import { describe, expect, test } from "bun:test";
import { buildConditionSelector, parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { conditionResolvers } from "./index";

function build(token: string, subject: string, options = {}) {
  const parsed = parseClassToken(token);
  const { resolved, unresolved } = resolveConditions(parseConditions(parsed.conditions), conditionResolvers(options));
  const built = buildConditionSelector(subject, resolved);
  return { ...built, unresolved };
}

describe("#06 relations", () => {
  test("text:red@group-hover -> .group:hover .…", () => {
    const { selector } = build("text:red@group-hover", ".text\\:red");
    expect(selector).toBe(".group:hover .text\\:red");
  });

  test("named group: @group-hover/card -> .group\\/card:hover .…", () => {
    const { selector } = build("x@group-hover/card", ".x");
    expect(selector).toBe(".group\\/card:hover .x");
  });

  test("@peer-checked -> .peer:checked ~ .…", () => {
    const { selector } = build("x@peer-checked", ".x");
    expect(selector).toBe(".peer:checked ~ .x");
  });

  test("@group-has-[…] -> .group:has(…) .…", () => {
    const { selector } = build("x@group-has-[.active]", ".x");
    expect(selector).toBe(".group:has(.active) .x");
  });

  test("@in-focus -> :where(:focus) .…", () => {
    const { selector } = build("x@in-focus", ".x");
    expect(selector).toBe(":where(:focus) .x");
  });
});

describe("#06 attributes", () => {
  test("@data-active -> [data-active]", () => {
    expect(build("x@data-active", ".x").selector).toBe(".x[data-active]");
  });

  test('@data-[size=large] -> [data-size="large"]', () => {
    expect(build("x@data-[size=large]", ".x").selector).toBe('.x[data-size="large"]');
  });

  test('@aria-checked -> [aria-checked="true"]', () => {
    expect(build("x@aria-checked", ".x").selector).toBe('.x[aria-checked="true"]');
  });

  test('@aria-[expanded=true] -> [aria-expanded="true"]', () => {
    expect(build("x@aria-[expanded=true]", ".x").selector).toBe('.x[aria-expanded="true"]');
  });

  test("NOT on a data attribute -> :not([data-active])", () => {
    expect(build("x@!data-active", ".x").selector).toBe(".x:not([data-active])");
  });
});

describe("#06 direction", () => {
  test('@rtl -> [dir="rtl"] ancestor', () => {
    expect(build("x@rtl", ".x").selector).toBe('[dir="rtl"] .x');
  });
  test('@ltr -> [dir="ltr"] ancestor', () => {
    expect(build("x@ltr", ".x").selector).toBe('[dir="ltr"] .x');
  });
});

describe("#06 media features", () => {
  test("@dark (default media trigger) -> @media (prefers-color-scheme: dark)", () => {
    const { parents } = build("x@dark", ".x");
    expect(parents).toEqual(["@media (prefers-color-scheme: dark)"]);
  });

  test("@dark with class trigger -> .dark ancestor (soft dep #16)", () => {
    const { selector, parents } = build("x@dark", ".x", { dark: "class" });
    expect(selector).toBe(".dark .x");
    expect(parents).toEqual([]);
  });

  test("@motion-reduce / @contrast-more / @forced-colors", () => {
    expect(build("x@motion-reduce", ".x").parents).toEqual(["@media (prefers-reduced-motion: reduce)"]);
    expect(build("x@contrast-more", ".x").parents).toEqual(["@media (prefers-contrast: more)"]);
    expect(build("x@forced-colors", ".x").parents).toEqual(["@media (forced-colors: active)"]);
  });

  test("@portrait / @print / @starting", () => {
    expect(build("x@portrait", ".x").parents).toEqual(["@media (orientation: portrait)"]);
    expect(build("x@print", ".x").parents).toEqual(["@media print"]);
    expect(build("x@starting", ".x").parents).toEqual(["@starting-style"]);
  });
});

describe("#06 media features — v00.33 common additions", () => {
  test("@os-dark / @os-light (always OS media, distinct from @dark/@light)", () => {
    expect(build("x@os-dark", ".x").parents).toEqual(["@media (prefers-color-scheme: dark)"]);
    expect(build("x@os-light", ".x").parents).toEqual(["@media (prefers-color-scheme: light)"]);
    // unaffected by the class trigger that retargets @dark/@light
    expect(build("x@os-dark", ".x", { dark: "class" }).parents).toEqual(["@media (prefers-color-scheme: dark)"]);
  });
  test("@transparency-safe / @transparency-reduce", () => {
    expect(build("x@transparency-safe", ".x").parents).toEqual(["@media (prefers-reduced-transparency: no-preference)"]);
    expect(build("x@transparency-reduce", ".x").parents).toEqual(["@media (prefers-reduced-transparency: reduce)"]);
  });
  test("@pointer-coarse / @pointer-fine / @touch / @stylus", () => {
    expect(build("x@pointer-coarse", ".x").parents).toEqual(["@media (pointer: coarse)"]);
    expect(build("x@pointer-fine", ".x").parents).toEqual(["@media (pointer: fine)"]);
    expect(build("x@touch", ".x").parents).toEqual(["@media (hover: none) and (pointer: coarse)"]);
    expect(build("x@stylus", ".x").parents).toEqual(["@media (hover: none) and (pointer: fine)"]);
  });
  // (NOT-negation of media features now works — covered in the v00.34 "#07 NOT" block.)
  test("stacks with a pseudo suffix (media parent + :hover)", () => {
    const b = build("x@os-dark@hover", ".x");
    expect(b.parents).toEqual(["@media (prefers-color-scheme: dark)"]);
    expect(b.selector).toBe(".x:hover");
  });
});

describe("#10 bare @supports feature (v00.33)", () => {
  test("@grid -> @supports (display: grid)", () => {
    expect(build("x@grid", ".x").parents).toEqual(["@supports (display: grid)"]);
  });
  test("functional @supports(...) still works alongside the bare shortcut", () => {
    expect(build("x@supports(display:flex)", ".x").parents).toEqual(["@supports (display:flex)"]);
  });
});

describe("#07 NOT negates at-rule parents (v00.34, Tailwind not-* parity)", () => {
  test("@!forced-colors / @!motion-reduce -> @media not (…)", () => {
    expect(build("x@!forced-colors", ".x").parents).toEqual(["@media not (forced-colors: active)"]);
    expect(build("x@!motion-reduce", ".x").parents).toEqual(["@media not (prefers-reduced-motion: reduce)"]);
  });
  test("@!supports(...) / @!grid -> @supports not (…)", () => {
    expect(build("x@!supports(display:grid)", ".x").parents).toEqual(["@supports not (display:grid)"]);
    expect(build("x@!grid", ".x").parents).toEqual(["@supports not (display: grid)"]);
  });
  test("compound query is wrapped so `not` binds the whole condition", () => {
    expect(build("x@!touch", ".x").parents).toEqual(["@media not ((hover: none) and (pointer: coarse))"]);
  });
  test("breakpoint negates too: @!md -> @media not (min-width)", () => {
    expect(build("x@!md", ".x").parents).toEqual(["@media not (min-width: 48rem)"]);
  });
  test("@!starting (no query) passes through unchanged", () => {
    expect(build("x@!starting", ".x").parents).toEqual(["@starting-style"]);
  });
  test("suffix negation (@!disabled) is unaffected", () => {
    expect(build("x@!disabled", ".x").selector).toBe(".x:not(:disabled)");
  });
});

describe("#06 media features — v00.34 additions", () => {
  test("inverted-colors / noscript", () => {
    expect(build("x@inverted-colors", ".x").parents).toEqual(["@media (inverted-colors: inverted)"]);
    expect(build("x@noscript", ".x").parents).toEqual(["@media (scripting: none)"]);
  });
  test("pointer-none / any-pointer-{fine,coarse,none}", () => {
    expect(build("x@pointer-none", ".x").parents).toEqual(["@media (pointer: none)"]);
    expect(build("x@any-pointer-fine", ".x").parents).toEqual(["@media (any-pointer: fine)"]);
    expect(build("x@any-pointer-coarse", ".x").parents).toEqual(["@media (any-pointer: coarse)"]);
    expect(build("x@any-pointer-none", ".x").parents).toEqual(["@media (any-pointer: none)"]);
  });
});

describe("#06 group/peer/in + aria & data (v00.34)", () => {
  test("group-aria-* / peer-aria-* compose the attribute onto the marker", () => {
    expect(build("x@group-aria-checked", ".x").selector).toBe('.group[aria-checked="true"] .x');
    expect(build("x@peer-aria-[expanded=true]", ".x").selector).toBe('.peer[aria-expanded="true"] ~ .x');
  });
  test("group-data-* and marker-less in-aria-*", () => {
    expect(build("x@group-data-active", ".x").selector).toBe(".group[data-active] .x");
    expect(build("x@in-aria-checked", ".x").selector).toBe(':where([aria-checked="true"]) .x');
  });
});

describe("#06 stacking with #05 (selector-first normalization)", () => {
  test("relation prefix + pseudo suffix + media parent compose regardless of order", () => {
    const a = build("x@group-hover@hover@dark", ".x");
    const b = build("x@dark@hover@group-hover", ".x");
    expect(a.selector).toBe(b.selector);
    expect(a.parents).toEqual(b.parents);
    expect(a.selector).toBe(".group:hover .x:hover");
    expect(a.parents).toEqual(["@media (prefers-color-scheme: dark)"]);
  });
});
