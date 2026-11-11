import { describe, expect, test } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertRule, testerPromise } from "../../tests/testers";
import { presetStandard } from "../index";

/**
 * Integration: the `@` condition axis wired into the live generator.
 * `assertRule` checks the default (rule) layer; media/at-rule conditions wrap the
 * whole rule, so those also surface there.
 */
describe("@ condition axis — live generator integration", () => {
  // Pseudo-class condition.
  assertRule("text-color:red-500@hover", ".text-color\\:red-500\\@hover:hover{color:var(--color-red-500);}");
  assertRule("p:4@hover", ".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");

  // Condition negation.
  assertRule("text-color:red-500@!disabled", ".text-color\\:red-500\\@\\!disabled:not(:disabled){color:var(--color-red-500);}");

  // Relational condition.
  assertRule("text-color:red-500@group-hover", "[data-css-group]:hover .text-color\\:red-500\\@group-hover{color:var(--color-red-500);}");

  // Attribute condition.
  assertRule("text-color:red-500@data-[state=open]", '.text-color\\:red-500\\@data-\\[state\\=open\\][data-state="open"]{color:var(--color-red-500);}');

  // Generic component attributes remain available when explicitly requested;
  // their names no longer opt components into TeaCSS context or relations.
  assertRule("d:block@data-[mode=single]", '.d\\:block\\@data-\\[mode\\=single\\][data-mode="single"]{display:block;}');
  assertRule("d:block@data-[theme=component]", '.d\\:block\\@data-\\[theme\\=component\\][data-theme="component"]{display:block;}');
  assertRule("d:block@data-group", ".d\\:block\\@data-group[data-group]{display:block;}");
  assertRule("d:block@data-peer", ".d\\:block\\@data-peer[data-peer]{display:block;}");
  assertRule("d:block@group-data-[mode=single]", '[data-css-group][data-mode="single"] .d\\:block\\@group-data-\\[mode\\=single\\]{display:block;}');

  // Writing-direction condition.
  assertRule("text-color:red-500@rtl", '.text-color\\:red-500\\@rtl:is([dir="rtl"],[dir="rtl"] *){color:var(--color-red-500);}');

  // Direction guards the styled element, so it holds wherever `dir` sits relative to a
  // relational context and in either authored order.
  assertRule(["p:4@group-hover@rtl", "p:4@rtl@group-hover"], '[data-css-group]:hover .p\\:4\\@group-hover\\@rtl:is([dir="rtl"],[dir="rtl"] *),[data-css-group]:hover .p\\:4\\@rtl\\@group-hover:is([dir="rtl"],[dir="rtl"] *){padding:calc(var(--spacing) * 4);}');
  // Both guards sit on the styled element, so `@rtl@dark` and `@dark@rtl` hold on the same element.
  assertRule("p:4@rtl@dark", '.p\\:4\\@rtl\\@dark:is([dir="rtl"],[dir="rtl"] *):is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *){padding:calc(var(--spacing) * 4);}');
  assertRule("p:4@dark@rtl", '.p\\:4\\@dark\\@rtl:is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *):is([dir="rtl"],[dir="rtl"] *){padding:calc(var(--spacing) * 4);}');
  assertRule(["p:4@peer-checked@ltr", "p:4@in-focus@rtl@>li"], ':focus .p\\:4\\@in-focus\\@rtl\\@\\>li:is([dir="rtl"],[dir="rtl"] *) > li,[data-css-peer]:checked ~ .p\\:4\\@peer-checked\\@ltr:is([dir="ltr"],[dir="ltr"] *){padding:calc(var(--spacing) * 4);}');
  // A bare ancestor state has the specificity of `.x:hover`, so it follows the unconditional utility it overrides.
  assertRule(["d:none", "d:block@in-hover"], ":hover .d\\:block\\@in-hover{display:block;}.d\\:none{display:none;}");
  assertRule(["opacity:100@in-aria-[checked=true]", "p:2@in-data-open"], '[data-open] .p\\:2\\@in-data-open{padding:calc(var(--spacing) * 2);}[aria-checked="true"] .opacity\\:100\\@in-aria-\\[checked\\=true\\]{opacity:100%;}');

  // A member with too many pseudo-elements is unmatched while the shortcut's other members apply.
  test("a shortcut member with two pseudo-elements does not block the others", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      shortcuts: [
        ["a", "p:1 d:none@::before@::after"],
        ["b", "p:1 tab@::before"],
        ["tab", "d:none@::after"],
      ],
    });
    for (const candidate of ["a", "b"]) {
      const { css } = await generator.generate(new Set([candidate]), { minify: true, preflights: false });
      expect(css).toContain(`.${candidate}{padding:calc(var(--spacing) * 1);}`);
      expect(css).not.toContain("display:none");
    }
  });

  test("a token with two pseudo-elements is unmatched and leaves the sheet intact", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const { css, matched } = await generator.generate('<div class="p:4@::before@::after m:2">', { minify: true, preflights: false });
    expect(css).toContain(".m\\:2{margin:calc(var(--spacing) * 2);}");
    expect(css).not.toContain("padding");
    expect([...matched]).toEqual(["m:2"]);
    expect(await generator.matchVariants("p:4@::before@::after")).toEqual([]);
  });

  // Target combinator condition.
  assertRule("text-color:red-500@>li", ".text-color\\:red-500\\@\\>li > li{color:var(--color-red-500);}");

  // Viewport breakpoint.
  assertRule("text-color:red-500@md", "@media (min-width: 1024px){.text-color\\:red-500\\@md{color:var(--color-red-500);}}");

  // Container query.
  assertRule("text-color:red-500@container-sm", "@container (min-width: 24rem){.text-color\\:red-500\\@container-sm{color:var(--color-red-500);}}");

  // Arbitrary at-rule.
  assertRule("text-color:red-500@supports(display:grid)", "@supports (display:grid){.text-color\\:red-500\\@supports\\(display\\:grid\\){color:var(--color-red-500);}}");

  // Invalid condition grammar stays unmatched.
  assertRule("d:block@media(display:grid])", "");
  assertRule("d:block@[.x}]", "");
  assertRule("d:block@[>]", "");
  assertRule("d:block@[>123]", "");
  assertRule("d:block@[[foo=]]", "");
  assertRule("d:block@[:not(.a,)]", "");
  assertRule("d:block@[.a(bar)]", "");
  assertRule("d:block@[||td]", "");
  assertRule("d:block@[[*]]", "");
  assertRule("d:block@[:nth-child(foo)]", "");
  assertRule("d:block@[:nth-col(foo)]", "");
  assertRule("d:block@[:lang()]", "");
  assertRule("d:block@[:dir(foo)]", "");
  assertRule("d:block@[:active-view-transition-type()]", "");
  assertRule("d:block@[:active-view-transition-type(foo bar)]", "");
  assertRule("d:block@[::part()]", "");
  assertRule("d:block@[::part(a,b)]", "");
  assertRule("d:block@[::slotted(.a>.b)]", "");
  assertRule("d:block@[::highlight(initial)]", "");
  assertRule("d:block@[:state(default)]", "");
  assertRule("d:block@[:active-view-transition-type(inherit)]", "");
  assertRule("d:block@[::view-transition-old(revert)]", "");
  // Argument-bearing pseudos whose validators had no coverage: each rejects an
  // empty or malformed body and keeps a well-formed one.
  assertRule("d:block@[:host()]", "");
  assertRule("d:block@[:host(div)]", ".d\\:block\\@\\[\\:host\\(div\\)\\]:host(div){display:block;}");
  assertRule("d:block@[:host(.theme-dark)]", ".d\\:block\\@\\[\\:host\\(\\.theme-dark\\)\\]:host(.theme-dark){display:block;}");
  assertRule("d:block@[:cue()]", "");
  assertRule("d:block@[:cue(b)]", ".d\\:block\\@\\[\\:cue\\(b\\)\\]:cue(b){display:block;}");
  assertRule("d:block@[::view-transition-group()]", "");
  assertRule("d:block@[::view-transition-group(1bad)]", "");
  assertRule("d:block@[::view-transition-group(card)]", ".d\\:block\\@\\[\\:\\:view-transition-group\\(card\\)\\]::view-transition-group(card){display:block;}");
  assertRule("d:block@[::view-transition-image-pair(card)]", ".d\\:block\\@\\[\\:\\:view-transition-image-pair\\(card\\)\\]::view-transition-image-pair(card){display:block;}");

  // A pseudo-element with no name emits a selector browsers drop whole, so the
  // token stays unmatched instead — on every structural path, not just `@::`.
  assertRule("d:block@::", "");
  assertRule("d:block@::/*c*/", "");
  assertRule("d:block@>li::", "");
  assertRule("d:block@_p::", "");
  assertRule("d:block@+span::", "");
  assertRule("d:block@~span::", "");
  assertRule("d:block@.cls::", "");
  assertRule("d:block@#id::", "");
  // A name the engine does not recognize still passes through: vendor-prefixed
  // pseudo-elements are legitimate and unknowable up front.
  assertRule("d:block@::-webkit-scrollbar", ".d\\:block\\@\\:\\:-webkit-scrollbar::-webkit-scrollbar{display:block;}");
  assertRule("d:block@>li::before", ".d\\:block\\@\\>li\\:\\:before > li::before{display:block;}");
  assertRule("d:block@.cls::before", ".d\\:block\\@\\.cls\\:\\:before.cls::before{display:block;}");
  assertRule("d:block@nth-[foo]", "");
  assertRule("d:block@nth-[2n++1]", "");
  assertRule("d:block@data-[x.y=z]", "");

  test("arbitrary pseudo-elements participate in the per-token limit", async () => {
    expect((await (await testerPromise).generate("d:block@[::before]@::after")).css).toBe("");
    expect((await (await testerPromise).generate("d:block@::after@[::before]")).css).toBe("");
  });

  test("direct structural pseudo-elements retain supported chains", async () => {
    const slotted = await (await testerPromise).generate("d:block@::slotted(*)::before");
    const part = await (await testerPromise).generate("d:block@::part(tab)::before");

    expect(slotted.css).toContain("::slotted(*)::before");
    expect(part.css).toContain("::part(tab)::before");
  });

  test("deeply nested arbitrary selectors fail closed within the parser budget", async () => {
    const nested = `${":not(".repeat(6_400)}.a${")".repeat(6_400)}`;
    const result = await (await testerPromise).generate(`d:block@[:not(${nested})]`);
    expect(result.css).toEqual("");
    expect([...result.matched]).toEqual([]);
  }, 1_000);

  // Dark mode condition uses only the selected page root.
  assertRule("text-color:red-500@dark", '.text-color\\:red-500\\@dark:is(:root:where(html[data-css-appearance="dark"]),:where(html[data-css-appearance="dark"]) *){color:var(--color-red-500);}');

  // Stacked selector-first normalization: write order does not change output.
  assertRule("text-color:red-500@hover@group-hover", "[data-css-group]:hover .text-color\\:red-500\\@hover\\@group-hover:hover{color:var(--color-red-500);}");
  assertRule("text-color:red-500@group-hover@hover", "[data-css-group]:hover .text-color\\:red-500\\@group-hover\\@hover:hover{color:var(--color-red-500);}");
});
