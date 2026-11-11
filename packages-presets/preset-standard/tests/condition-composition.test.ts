import { describe, expect, test } from "bun:test";
import { buildConditionSelector, parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { conditionResolvers, createMediaConditionResolver, relationalConditionResolver, withNot } from "../src/conditions";

function build(token: string, subject: string, options = {}) {
  const parsed = parseClassToken(token);
  const { resolved, unresolved } = resolveConditions(parseConditions(parsed.conditions), conditionResolvers(options));
  const built = buildConditionSelector(subject, resolved);
  return { ...built, unresolved };
}

describe("relational conditions", () => {
  test("text:red@group-hover -> [data-css-group]:hover .…", () => {
    const { selector } = build("text:red@group-hover", ".text\\:red");
    expect(selector).toBe("[data-css-group]:hover .text\\:red");
  });

  test('named group: @group-hover/card -> [data-css-group~="card"]:hover .…', () => {
    const { selector } = build("x@group-hover/card", ".x");
    expect(selector).toBe('[data-css-group~="card"]:hover .x');
  });

  test("@peer-checked -> [data-css-peer]:checked ~ .…", () => {
    const { selector } = build("x@peer-checked", ".x");
    expect(selector).toBe("[data-css-peer]:checked ~ .x");
  });

  test("@group-has-[…] -> [data-css-group]:has(…) .…", () => {
    const { selector } = build("x@group-has-[.active]", ".x");
    expect(selector).toBe("[data-css-group]:has(.active) .x");
  });

  test("relational has arguments decode spaces and retain nested selectors", () => {
    expect(build("x@group-has-[.active_.child]", ".x").selector).toEqual("[data-css-group]:has(.active .child) .x");
    expect(build("x@peer-has-[[data-state=active]:not([hidden])]", ".x").selector).toEqual("[data-css-peer]:has([data-state=active]:not([hidden])) ~ .x");
    expect(build("x@in-has-[:not([hidden])]", ".x").selector).toEqual(":where(:has(:not([hidden]))) .x");
  });

  test("relational has arguments reject empty and unbalanced values", () => {
    expect(build("x@group-has-[]", ".x").unresolved.map((condition) => condition.value)).toEqual(["group-has-[]"]);
    expect(build("x@peer-has-[:not(.active]", ".x").unresolved.map((condition) => condition.value)).toEqual(["peer-has-[:not(.active]"]);
  });

  test("relational has arguments reject invalid selector bodies", () => {
    expect(build("x@group-has-[a@b]", ".x").unresolved.map((condition) => condition.value)).toEqual(["group-has-[a@b]"]);
    expect(build("x@peer-has-[.a..b~~]", ".x").unresolved.map((condition) => condition.value)).toEqual(["peer-has-[.a..b~~]"]);
    expect(build("x@group-has-[>>><<]", ".x").unresolved.map((condition) => condition.value)).toEqual(["group-has-[>>><<]"]);
    expect(build("x@in-has-[.x{top:0}]", ".x").unresolved.map((condition) => condition.value)).toEqual(["in-has-[.x{top:0}]"]);
    expect(build("x@group-has-[::before]", ".x").unresolved.map((condition) => condition.value)).toEqual(["group-has-[::before]"]);
  });

  test("relational has arguments accept relative combinators and selector lists", () => {
    expect(build("x@group-has-[img]", ".x").selector).toEqual("[data-css-group]:has(img) .x");
    expect(build("x@group-has-[>img]", ".x").selector).toEqual("[data-css-group]:has(>img) .x");
    expect(build("x@group-has-[+img]", ".x").selector).toEqual("[data-css-group]:has(+img) .x");
    expect(build("x@group-has-[~img]", ".x").selector).toEqual("[data-css-group]:has(~img) .x");
    expect(build("x@group-has-[img,>a]", ".x").selector).toEqual("[data-css-group]:has(img,>a) .x");
  });

  test("named relational markers ignore slashes inside bracket arguments", () => {
    expect(build('x@group-has-[[href="/docs"]]/card', ".x").selector).toEqual('[data-css-group~="card"]:has([href="/docs"]) .x');
  });

  test("named relational markers reject an empty name", () => {
    expect(build("x@group-hover/", ".x").unresolved.map((condition) => condition.value)).toEqual(["group-hover/"]);
    expect(build("x@peer-has-[.active]/", ".x").unresolved.map((condition) => condition.value)).toEqual(["peer-has-[.active]/"]);
  });

  test("@in-focus -> :where(:focus) .…", () => {
    const { selector } = build("x@in-focus", ".x");
    expect(selector).toBe(":where(:focus) .x");
  });

  test("does not resolve inherited pseudo-state names", () => {
    const constructor = { raw: "group-constructor", kind: "named" as const, negate: false, value: "group-constructor" };
    const toString = { raw: "peer-toString", kind: "named" as const, negate: false, value: "peer-toString" };

    expect(relationalConditionResolver(constructor, { conditions: [constructor] })).toEqual(undefined);
    expect(relationalConditionResolver(toString, { conditions: [toString] })).toEqual(undefined);
  });
});

describe("attribute conditions", () => {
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

  test("attribute values escape quotes and backslashes when canonicalized", () => {
    expect(build(String.raw`x@data-[label='a"b\\c']`, ".x").selector).toEqual(String.raw`.x[data-label="a\"b\\c"]`);
    expect(build(String.raw`x@group-aria-[label='a"b\\c']`, ".x").selector).toEqual(String.raw`[data-css-group][aria-label="a\"b\\c"] .x`);
  });

  test("attribute requoting preserves existing CSS string escapes", () => {
    expect(build(String.raw`x@data-[label="a\"b"]`, ".x").selector).toEqual(String.raw`.x[data-label="a\"b"]`);
    expect(build(String.raw`x@data-[label="a\\b"]`, ".x").selector).toEqual(String.raw`.x[data-label="a\\b"]`);
  });

  test("a double-quoted attribute value must be one CSS string", () => {
    expect(build('x@data-[x="a b"]', ".x").selector).toBe('.x[data-x="a b"]');
    for (const value of ['data-[x="a""b"]', 'data-[x="]', String.raw`data-[x="a\"]`, 'aria-[x="a""b"]', 'group-data-[x="a""b"]']) {
      expect(build(`x@${value}`, ".x").unresolved.map((condition) => condition.value)).toEqual([value]);
    }
  });

  test("arbitrary attribute keys must form CSS identifiers", () => {
    expect(build("x@data-[x.y=z]", ".x").unresolved.map((condition) => condition.value)).toEqual(["data-[x.y=z]"]);
    expect(build(String.raw`x@data-[x\.y=z]`, ".x").selector).toEqual(String.raw`.x[data-x\.y="z"]`);
  });

  test("NOT on a data attribute -> :not([data-active])", () => {
    expect(build("x@!data-active", ".x").selector).toBe(".x:not([data-active])");
  });
});

describe("writing-direction conditions", () => {
  test('@rtl -> [dir="rtl"] guard on the styled element', () => {
    expect(build("x@rtl", ".x").selector).toBe('.x:is([dir="rtl"],[dir="rtl"] *)');
  });
  test('@ltr -> [dir="ltr"] guard on the styled element', () => {
    expect(build("x@ltr", ".x").selector).toBe('.x:is([dir="ltr"],[dir="ltr"] *)');
  });
});

describe("media and environment conditions", () => {
  test("@dark / @light test html state on the final target", () => {
    const dark = build("x@dark", ".x");
    expect(dark.selector).toBe('.x:is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *)');
    expect(dark.parents).toEqual([]);
    const light = build("x@light", ".x");
    expect(light.selector).toBe('.x:is(:root:where(html[data-css-appearance="light"]),:where(html[data-css-appearance="light"]) *)');
    expect(light.parents).toEqual([]);
  });

  test("@dark retains canonical attributes alongside a configured root alias", () => {
    const dark = build("x@dark", ".x", { modeSelectors: { dark: ".night" } });
    expect(dark.selector).toBe('.x:is(:root:where(html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night))),:where(html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night))) *)');
    expect(dark.parents).toEqual([]);
  });

  test("root conditions remain outside arbitrary selector wrappers in either order", () => {
    const expected = 'div:not(.x):is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *)';
    expect(build("x@dark@[div:not(&)]", ".x").selector).toBe(expected);
    expect(build("x@[div:not(&)]@dark", ".x").selector).toBe(expected);
    expect(build("x@dark@[div:not(&)]@::before", ".x").selector).toBe(`${expected}::before`);
    expect(build("x@dark@[:where(&)]", ".x").selector).toBe(expected.replace("div:not(.x)", ":where(.x)"));
    expect(build("x@dark@[&>span]", ".x").selector).toBe(expected.replace("div:not(.x)", ".x>span"));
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

  test("does not resolve inherited media-map names", () => {
    const constructor = { raw: "constructor", kind: "named" as const, negate: false, value: "constructor" };
    const toString = { raw: "toString", kind: "named" as const, negate: false, value: "toString" };
    const resolveMedia = createMediaConditionResolver();

    expect(resolveMedia(constructor, { conditions: [constructor] })).toEqual(undefined);
    expect(resolveMedia(toString, { conditions: [toString] })).toEqual(undefined);
  });
});

describe("OS color-scheme, transparency, and pointer media conditions", () => {
  test("@os-dark / @os-light (always OS media, distinct from @dark/@light)", () => {
    expect(build("x@os-dark", ".x").parents).toEqual(["@media (prefers-color-scheme: dark)"]);
    expect(build("x@os-light", ".x").parents).toEqual(["@media (prefers-color-scheme: light)"]);
    // always OS media, regardless of the @dark selector config
    expect(build("x@os-dark", ".x", { modeSelectors: { dark: ".night" } }).parents).toEqual(["@media (prefers-color-scheme: dark)"]);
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
  // Media-feature negation is covered by the at-rule negation block below.
  test("stacks with a pseudo suffix (media parent + :hover)", () => {
    const b = build("x@os-dark@hover", ".x");
    expect(b.parents).toEqual(["@media (prefers-color-scheme: dark)"]);
    expect(b.selector).toBe(".x:hover");
  });
});

describe("functional @supports, @media, and @container conditions", () => {
  test("@supports(...) passes the query through verbatim", () => {
    expect(build("x@supports(display:flex)", ".x").parents).toEqual(["@supports (display:flex)"]);
  });
});

describe("condition negation for at-rule parents", () => {
  test("calls a successful wrapped resolver once", () => {
    let calls = 0;
    const resolver = withNot((condition) => {
      calls++;
      return condition.value === "hover" ? { suffix: ":hover" } : undefined;
    });

    expect(resolveConditions(parseConditions(["!hover"]), [resolver]).resolved).toEqual([{ suffix: ":not(:hover)" }]);
    expect(calls).toEqual(1);
  });

  test("probes a wrapped resolver twice only when its positive form cannot be negated", () => {
    let calls = 0;
    const resolver = withNot((condition) => {
      calls++;
      return condition.value === "mode" ? { prefix: ".mode " } : undefined;
    });

    expect(resolveConditions(parseConditions(["!mode"]), [resolver]).unresolved.map((condition) => condition.raw)).toEqual(["!mode"]);
    expect(calls).toEqual(2);
  });

  test("@!forced-colors / @!motion-reduce -> @media not (…)", () => {
    expect(build("x@!forced-colors", ".x").parents).toEqual(["@media not (forced-colors: active)"]);
    expect(build("x@!motion-reduce", ".x").parents).toEqual(["@media not (prefers-reduced-motion: reduce)"]);
  });
  test("@!supports(...) -> @supports not (…)", () => {
    expect(build("x@!supports(display:grid)", ".x").parents).toEqual(["@supports not (display:grid)"]);
  });
  test("compound query is wrapped so `not` binds the whole condition", () => {
    expect(build("x@!touch", ".x").parents).toEqual(["@media not ((hover: none) and (pointer: coarse))"]);
  });
  test("breakpoint negates too: @!md -> @media not (min-width)", () => {
    expect(build("x@!md", ".x").parents).toEqual(["@media not (min-width: 1024px)"]);
  });
  test("@!starting stays unresolved because @starting-style has no negatable query", () => {
    expect(build("x@!starting", ".x").unresolved.map((condition) => condition.raw)).toEqual(["!starting"]);
  });
  test("suffix negation (@!disabled) is unaffected", () => {
    expect(build("x@!disabled", ".x").selector).toBe(".x:not(:disabled)");
  });
});

describe("inversion, scripting, and additional pointer media conditions", () => {
  test("inverted-colors / noscript", () => {
    expect(build("x@inverted-colors", ".x").parents).toEqual(["@media (inverted-colors: inverted)"]);
    expect(build("x@noscript", ".x").parents).toEqual(["@media (scripting: none)"]);
  });
  test("hover-{hover,none} / any-hover-{hover,none}", () => {
    expect(build("x@hover-hover", ".x").parents).toEqual(["@media (hover: hover)"]);
    expect(build("x@hover-none", ".x").parents).toEqual(["@media (hover: none)"]);
    expect(build("x@any-hover-hover", ".x").parents).toEqual(["@media (any-hover: hover)"]);
    expect(build("x@any-hover-none", ".x").parents).toEqual(["@media (any-hover: none)"]);
  });

  test("@hover composes with the hover capability gate", () => {
    const built = build("bg-color:red-500@hover@hover-hover", ".bg-color\\:red-500");
    expect(built.parents).toEqual(["@media (hover: hover)"]);
    expect(built.selector.endsWith(":hover")).toEqual(true);
  });

  test("pointer-none / any-pointer-{fine,coarse,none}", () => {
    expect(build("x@pointer-none", ".x").parents).toEqual(["@media (pointer: none)"]);
    expect(build("x@any-pointer-fine", ".x").parents).toEqual(["@media (any-pointer: fine)"]);
    expect(build("x@any-pointer-coarse", ".x").parents).toEqual(["@media (any-pointer: coarse)"]);
    expect(build("x@any-pointer-none", ".x").parents).toEqual(["@media (any-pointer: none)"]);
  });
});

describe("relational ARIA and data conditions", () => {
  test("group-aria-* / peer-aria-* compose the attribute onto the marker", () => {
    expect(build("x@group-aria-checked", ".x").selector).toBe('[data-css-group][aria-checked="true"] .x');
    expect(build("x@peer-aria-[expanded=true]", ".x").selector).toBe('[data-css-peer][aria-expanded="true"] ~ .x');
  });
  test("group-data-* and marker-less in-aria-*", () => {
    expect(build("x@group-data-active", ".x").selector).toBe("[data-css-group][data-active] .x");
    expect(build("x@in-aria-checked", ".x").selector).toBe(':where([aria-checked="true"]) .x');
  });
});

describe("selector-first normalization across relational and pseudo-class conditions", () => {
  test("relation prefix + pseudo suffix + media parent compose regardless of order", () => {
    const a = build("x@group-hover@hover@os-dark", ".x");
    const b = build("x@os-dark@hover@group-hover", ".x");
    expect(a.selector).toBe(b.selector);
    expect(a.parents).toEqual(b.parents);
    expect(a.selector).toBe("[data-css-group]:hover .x:hover");
    expect(a.parents).toEqual(["@media (prefers-color-scheme: dark)"]);
  });
});
