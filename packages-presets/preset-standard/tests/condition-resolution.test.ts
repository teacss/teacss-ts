import { describe, expect, test } from "bun:test";
import { buildConditionSelector, parseClassToken, parseConditions, resolveConditions } from "@teacss/core";
import { type ConditionResolverOptions, conditionResolvers } from "../src/conditions";

function build(token: string, subject: string, theme?: object, options?: ConditionResolverOptions) {
  const parsed = parseClassToken(token);
  const { resolved, unresolved } = resolveConditions(parseConditions(parsed.conditions), conditionResolvers(options), theme);
  const built = buildConditionSelector(subject, resolved);
  return { ...built, unresolved };
}

describe("viewport breakpoint conditions (theme.breakpoint: sm 768px · md 1024px · lg 1280px · xl 1440px · xs 520px)", () => {
  test("d:flex@md -> @media (min-width: 1024px)", () => {
    expect(build("d:flex@md", ".d\\:flex").parents).toEqual(["@media (min-width: 1024px)"]);
  });

  test("d:none@max-sm -> @media (max-width: 768px)", () => {
    expect(build("d:none@max-sm", ".d\\:none").parents).toEqual(["@media (max-width: 768px)"]);
  });

  test("range d:block@sm@max-lg -> two AND parents", () => {
    expect(build("d:block@sm@max-lg", ".d\\:block").parents).toEqual(["@media (min-width: 768px)", "@media (max-width: 1280px)"]);
  });

  test("arbitrary @min-[600px] / @max-[600px]", () => {
    expect(build("w:full@min-[600px]", ".w\\:full").parents).toEqual(["@media (min-width: 600px)"]);
    expect(build("w:full@max-[600px]", ".w\\:full").parents).toEqual(["@media (max-width: 600px)"]);
  });

  test("arbitrary min/max accept CSS lengths and reject invalid dimensions", () => {
    expect(build("x@min-[calc(100px+1rem)]", ".x").parents).toEqual(["@media (min-width: calc(100px + 1rem))"]);
    expect(build("x@min-[nope]", ".x").unresolved.map((condition) => condition.value)).toEqual(["min-[nope]"]);
    expect(build("x@max-[50%]", ".x").unresolved.map((condition) => condition.value)).toEqual(["max-[50%]"]);
  });

  test("named breakpoint constructors reject invalid configured lengths", () => {
    expect(build("x@tablet", ".x", { breakpoint: { tablet: "wide" } }).unresolved.map((condition) => condition.value)).toEqual(["tablet"]);
    expect(build("x@max-tablet", ".x", { breakpoint: { tablet: "50%" } }).unresolved.map((condition) => condition.value)).toEqual(["max-tablet"]);
  });

  test("invalid arbitrary breakpoint syntax cannot be reclaimed by theme names", () => {
    expect(build("x@min-[wide]", ".x", { breakpoint: { "min-[wide]": "10px" } }).unresolved.map((condition) => condition.value)).toEqual(["min-[wide]"]);
    expect(build("x@max-[wide]", ".x", { breakpoint: { "[wide]": "10px" } }).unresolved.map((condition) => condition.value)).toEqual(["max-[wide]"]);
  });

  test("breakpoint values come from theme.breakpoint (override flows via resolve context)", () => {
    expect(build("x@md", ".x", { breakpoint: { md: "50em" } }).parents).toEqual(["@media (min-width: 50em)"]);
    // a custom name works too
    expect(build("x@tablet", ".x", { breakpoint: { tablet: "55rem" } }).parents).toEqual(["@media (min-width: 55rem)"]);
  });

  test("breakpoints ignore inherited names but allow an explicitly configured reserved name", () => {
    expect(build("x@max-constructor", ".x").unresolved.map((condition) => condition.value)).toEqual(["max-constructor"]);
    expect(build("x@constructor", ".x", { breakpoint: { constructor: "60rem" } }).parents).toEqual(["@media (min-width: 60rem)"]);
    expect(build("x@max-constructor", ".x", { breakpoint: { constructor: "60rem" } }).parents).toEqual(["@media (max-width: 60rem)"]);
  });

  test("a colliding breakpoint cannot reclaim an unsupported negated prefix condition", () => {
    expect(build("x@!dark", ".x", { breakpoint: { dark: "60rem" } }).unresolved.map((condition) => condition.raw)).toEqual(["!dark"]);
  });

  test("at-rule sits outside the selector (subject unchanged)", () => {
    const { selector, parents } = build("d:flex@md", ".d\\:flex");
    expect(selector).toBe(".d\\:flex");
    expect(parents).toEqual(["@media (min-width: 1024px)"]);
  });
});

describe("container-query conditions", () => {
  test("d:flex@container-sm -> @container (min-width: 24rem)", () => {
    expect(build("d:flex@container-sm", ".d\\:flex").parents).toEqual(["@container (min-width: 24rem)"]);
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

  test("container constructors validate arbitrary lengths and names", () => {
    expect(build("x@container-min-[calc(100px/2)]/sidebar", ".x").parents).toEqual(["@container sidebar (min-width: calc(100px / 2))"]);
    expect(build("x@container-min-[wide]", ".x").unresolved.map((condition) => condition.value)).toEqual(["container-min-[wide]"]);
    expect(build("x@container-sm/bad.name", ".x").unresolved.map((condition) => condition.value)).toEqual(["container-sm/bad.name"]);
    expect(build("x@container-sm/", ".x").unresolved.map((condition) => condition.value)).toEqual(["container-sm/"]);
  });

  test("named container constructors reject invalid configured lengths", () => {
    expect(build("x@container-card", ".x", undefined, { containers: { card: "wide" } }).unresolved.map((condition) => condition.value)).toEqual(["container-card"]);
    expect(build("x@container-max-card", ".x", undefined, { containers: { card: "50%" } }).unresolved.map((condition) => condition.value)).toEqual(["container-max-card"]);
  });

  test("invalid arbitrary container syntax cannot be reclaimed by configured names", () => {
    expect(build("x@container-min-[wide]", ".x", undefined, { containers: { "min-[wide]": "10px" } }).unresolved.map((condition) => condition.value)).toEqual(["container-min-[wide]"]);
    expect(build("x@container-max-[wide]", ".x", undefined, { containers: { "[wide]": "10px" } }).unresolved.map((condition) => condition.value)).toEqual(["container-max-[wide]"]);
  });

  test("bare @sm is still the viewport, not a container", () => {
    expect(build("x@sm", ".x").parents).toEqual(["@media (min-width: 768px)"]);
  });

  test("containers ignore inherited names but allow an explicitly configured reserved name", () => {
    expect(build("x@container-constructor", ".x").unresolved.map((condition) => condition.value)).toEqual(["container-constructor"]);
    expect(build("x@container-max-constructor", ".x").unresolved.map((condition) => condition.value)).toEqual(["container-max-constructor"]);
    expect(build("x@container-constructor", ".x", undefined, { containers: { constructor: "48rem" } }).parents).toEqual(["@container (min-width: 48rem)"]);
    expect(build("x@container-max-constructor", ".x", undefined, { containers: { constructor: "48rem" } }).parents).toEqual(["@container (max-width: 48rem)"]);
  });
});

describe("arbitrary at-rule conditions", () => {
  test("d:flex@media(min-width:600px) -> @media (min-width:600px)", () => {
    expect(build("d:flex@media(min-width:600px)", ".d\\:flex").parents).toEqual(["@media (min-width:600px)"]);
  });

  test("d:grid@supports(display:grid) -> @supports (display:grid)", () => {
    expect(build("d:grid@supports(display:grid)", ".d\\:grid").parents).toEqual(["@supports (display:grid)"]);
  });

  test("inner : not re-parsed (literal region)", () => {
    const { parents } = build("d:flex@supports(aspect-ratio:1/1)", ".d\\:flex");
    expect(parents).toEqual(["@supports (aspect-ratio:1/1)"]);
  });

  test("raw at-rules reject empty queries and preserve non-empty query text", () => {
    expect(build("x@media()", ".x").unresolved.map((condition) => condition.value)).toEqual(["media()"]);
    expect(build("x@supports( )", ".x").unresolved.map((condition) => condition.value)).toEqual(["supports( )"]);
    expect(build("x@container()", ".x").unresolved.map((condition) => condition.value)).toEqual(["container()"]);
    expect(build("x@media( print )", ".x").parents).toEqual(["@media ( print )"]);
  });

  test("at-rule queries decode underscores like bracket values", () => {
    expect(build("d:flex@media((min-width:600px)_and_(max-width:800px))", ".d\\:flex").parents).toEqual(["@media ((min-width:600px) and (max-width:800px))"]);
    expect(build("x@media(not_print)", ".x").parents).toEqual(["@media (not print)"]);
    expect(build("x@container(min-width:30rem)_", ".x").unresolved.map((condition) => condition.value)).toEqual(["container(min-width:30rem)_"]);
  });

  test("escaped underscores and nested-paren underscores stay literal", () => {
    expect(build("x@supports(font-family:my\\_font)", ".x").parents).toEqual(["@supports (font-family:my_font)"]);
    expect(build("x@media((min-resolution:_2dppx))", ".x").parents).toEqual(["@media ((min-resolution:_2dppx))"]);
  });

  test("underscore-only queries are whitespace-only after decoding and stay unresolved", () => {
    expect(build("x@media(_)", ".x").unresolved.map((condition) => condition.value)).toEqual(["media(_)"]);
  });

  test("raw at-rules reject unbalanced query structure", () => {
    expect(build("x@media((x)", ".x").unresolved.map((condition) => condition.value)).toEqual(["media((x)"]);
    expect(build("x@media(x))", ".x").unresolved.map((condition) => condition.value)).toEqual(["media(x))"]);
    expect(build('x@supports("x)', ".x").unresolved.map((condition) => condition.value)).toEqual(['supports("x)']);
    expect(build("x@media(display:grid])", ".x").unresolved.map((condition) => condition.value)).toEqual(["media(display:grid])"]);
  });

  test("stacks with a selector condition, at-rule outside", () => {
    const { selector, parents } = build("d:flex@media(min-width:600px)@hover", ".d\\:flex");
    expect(selector).toBe(".d\\:flex:hover");
    expect(parents).toEqual(["@media (min-width:600px)"]);
  });
});

describe("arbitrary selector conditions (@[…])", () => {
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

  test("quoted and escaped ampersands remain selector literals", () => {
    expect(build('x@[[data-label="&"]]', ".x").selector).toEqual('.x[data-label="&"]');
    expect(build("x@[.icon\\&]", ".x").selector).toEqual(".x.icon\\&");
    expect(build("x@[:/*x*/before]", ".x").selector).toEqual(".x:/*x*/before");
  });

  test("standard functional pseudos accept their common legal forms", () => {
    expect(build("x@[:nth-child(2n+1)]", ".x").selector).toEqual(".x:nth-child(2n+1)");
    expect(build("x@[:nth-col(2n+1)]", ".x").selector).toEqual(".x:nth-col(2n+1)");
    expect(build("x@[:lang(en)]", ".x").selector).toEqual(".x:lang(en)");
    expect(build("x@[:dir(rtl)]", ".x").selector).toEqual(".x:dir(rtl)");
    expect(build("x@[:active-view-transition-type(forward,back)]", ".x").selector).toEqual(".x:active-view-transition-type(forward,back)");
    expect(build("x@[::part(tab)]", ".x").selector).toEqual(".x::part(tab)");
    expect(build("x@[::slotted(.item)]", ".x").selector).toEqual(".x::slotted(.item)");
    expect(build("x@[::highlight(search)]", ".x").selector).toEqual(".x::highlight(search)");
    expect(build("x@[:state(open)]", ".x").selector).toEqual(".x:state(open)");
    expect(build("x@[::view-transition-old(root)]", ".x").selector).toEqual(".x::view-transition-old(root)");
    expect(build("x@[::slotted(*)::before]", ".x").selector).toEqual(".x::slotted(*)::before");
    expect(build("x@[::part(tab)::before]", ".x").selector).toEqual(".x::part(tab)::before");
    expect(build("x@[:not(:not(:hover))]", ".x").selector).toEqual(".x:not(:not(:hover))");
  });

  test("top-level selector lists remain unresolved instead of leaking unbound branches", () => {
    expect(build("x@[:hover,:focus]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:hover,:focus]"]);
    expect(build("x@[&.active,&[data-active]]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[&.active,&[data-active]]"]);
  });

  test("unrepresentable repeated or divergent subjects remain unresolved", () => {
    expect(build("x@[&+&]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[&+&]"]);
    expect(build("x@[.a_&,.b_&]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[.a_&,.b_&]"]);
  });

  test("syntactically invalid selector fragments remain unresolved", () => {
    expect(build("x@[.x}]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[.x}]"]);
    expect(build("x@[>]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[>]"]);
    expect(build("x@[>123]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[>123]"]);
    expect(build("x@[[foo=]]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[[foo=]]"]);
    expect(build("x@[:not(.a,)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:not(.a,)]"]);
    expect(build("x@[.a(bar)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[.a(bar)]"]);
    expect(build("x@[||td]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[||td]"]);
    expect(build("x@[[*]]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[[*]]"]);
    expect(build("x@[:nth-child(foo)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:nth-child(foo)]"]);
    expect(build("x@[:nth-col(foo)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:nth-col(foo)]"]);
    expect(build("x@[:lang()]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:lang()]"]);
    expect(build("x@[:dir(foo)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:dir(foo)]"]);
    expect(build("x@[:active-view-transition-type()]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:active-view-transition-type()]"]);
    expect(build("x@[:active-view-transition-type(foo bar)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:active-view-transition-type(foo bar)]"]);
    expect(build("x@[::part()]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[::part()]"]);
    expect(build("x@[::part(a,b)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[::part(a,b)]"]);
    expect(build("x@[::slotted(.a>.b)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[::slotted(.a>.b)]"]);
    expect(build("x@[::highlight(initial)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[::highlight(initial)]"]);
    expect(build("x@[:state(default)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:state(default)]"]);
    expect(build("x@[:active-view-transition-type(inherit)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[:active-view-transition-type(inherit)]"]);
    expect(build("x@[::view-transition-old(revert)]", ".x").unresolved.map((condition) => condition.value)).toEqual(["[::view-transition-old(revert)]"]);
  });
});

describe("a breakpoint the theme gives as no string", () => {
  test("leaves the condition unmatched, as teacss-rs does, instead of throwing", () => {
    const theme = { breakpoint: { wide: 768, sm: "40rem" } };
    for (const token of ["x@wide", "x@max-wide"]) expect(build(token, ".x", theme).unresolved.map((condition) => condition.value)).toEqual([token.slice(2)]);
    expect(build("x@sm", ".x", theme).unresolved).toEqual([]);
  });
});
