import { describe, expect, test } from "bun:test";
import { buildConditionSelector, parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { conditionResolvers } from "./index";

function build(token: string, subject: string, options = {}) {
  const parsed = parseClassToken(token);
  const { resolved, unresolved } = resolveConditions(parseConditions(parsed.conditions), conditionResolvers(options));
  const built = buildConditionSelector(subject, resolved);
  return { ...built, unresolved };
}

describe("#08 breakpoints", () => {
  test("flex@md -> @media (min-width: 48rem)", () => {
    expect(build("flex@md", ".flex").parents).toEqual(["@media (min-width: 48rem)"]);
  });

  test("hidden@max-sm -> @media (max-width: 40rem)", () => {
    expect(build("hidden@max-sm", ".hidden").parents).toEqual(["@media (max-width: 40rem)"]);
  });

  test("range block@sm@max-lg -> two AND parents", () => {
    expect(build("block@sm@max-lg", ".block").parents).toEqual(["@media (min-width: 40rem)", "@media (max-width: 64rem)"]);
  });

  test("arbitrary @min-[600px] / @max-[600px]", () => {
    expect(build("w:full@min-[600px]", ".w\\:full").parents).toEqual(["@media (min-width: 600px)"]);
    expect(build("w:full@max-[600px]", ".w\\:full").parents).toEqual(["@media (max-width: 600px)"]);
  });

  test("breakpoint values come from theme (override)", () => {
    expect(build("x@md", ".x", { breakpoints: { md: "50em" } }).parents).toEqual(["@media (min-width: 50em)"]);
  });

  test("at-rule sits outside the selector (subject unchanged)", () => {
    const { selector, parents } = build("flex@md", ".flex");
    expect(selector).toBe(".flex");
    expect(parents).toEqual(["@media (min-width: 48rem)"]);
  });
});

describe("#11 container queries", () => {
  test("flex@container-sm -> @container (min-width: 24rem)", () => {
    expect(build("flex@container-sm", ".flex").parents).toEqual(["@container (min-width: 24rem)"]);
  });

  test("@container-max-sm -> @container (max-width: 24rem)", () => {
    expect(build("x@container-max-sm", ".x").parents).toEqual(["@container (max-width: 24rem)"]);
  });

  test("@container-min-[475px] -> @container (min-width: 475px)", () => {
    expect(build("x@container-min-[475px]", ".x").parents).toEqual(["@container (min-width: 475px)"]);
  });

  test("named @container-sm/sidebar -> @container sidebar (min-width: 24rem)", () => {
    expect(build("x@container-sm/sidebar", ".x").parents).toEqual(["@container sidebar (min-width: 24rem)"]);
  });

  test("bare @sm is still the viewport, not a container", () => {
    expect(build("x@sm", ".x").parents).toEqual(["@media (min-width: 40rem)"]);
  });
});

describe("#10 arbitrary at-rules", () => {
  test("flex@media(min-width:600px) -> @media (min-width:600px)", () => {
    expect(build("flex@media(min-width:600px)", ".flex").parents).toEqual(["@media (min-width:600px)"]);
  });

  test("grid@supports(display:grid) -> @supports (display:grid)", () => {
    expect(build("grid@supports(display:grid)", ".grid").parents).toEqual(["@supports (display:grid)"]);
  });

  test("inner : not re-parsed (literal region)", () => {
    const { parents } = build("flex@supports(aspect-ratio:1/1)", ".flex");
    expect(parents).toEqual(["@supports (aspect-ratio:1/1)"]);
  });

  test("stacks with a selector condition, at-rule outside", () => {
    const { selector, parents } = build("flex@media(min-width:600px)@hover", ".flex");
    expect(selector).toBe(".flex:hover");
    expect(parents).toEqual(["@media (min-width:600px)"]);
  });
});

describe("#09 arbitrary selector @[…]", () => {
  test("implicit leading & : @[>li.active] -> subject>li.active", () => {
    expect(build("text:red@[>li.active]", ".text\\:red").selector).toBe(".text\\:red>li.active");
  });

  test("explicit & ancestor: @[.parent_&] -> .parent subject (_ -> space)", () => {
    expect(build("text:red@[.parent_&]", ".text\\:red").selector).toBe(".parent .text\\:red");
  });

  test("selector with spaces via _ : @[.a_>_&] -> .a > subject", () => {
    expect(build("x@[.a_>_&]", ".x").selector).toBe(".a > .x");
  });

  test("stacks with other conditions (normalized)", () => {
    const { selector } = build("x@[.parent_&]@hover", ".x");
    expect(selector).toBe(".parent .x:hover");
  });

  test("cross-part escape hatch: reference a sibling data-part", () => {
    const { selector } = build("x@[[data-part=trigger][data-state=active]_~_&]", ".x");
    expect(selector).toBe("[data-part=trigger][data-state=active] ~ .x");
  });
});
