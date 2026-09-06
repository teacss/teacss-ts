import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetShortcuts } from "../src/index";

const generatorPromise = createGenerator<Theme>({
  presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()],
});

// Inspect emitted CSS declarations, including their selector and at-rule scope.
// Browser tests are still needed to prove computed styles and nested DOM behavior.
async function declarations(input: string, property: string) {
  const generator = await generatorPromise;
  const result = await generator.generate(input, { preflights: false });
  const entries: string[] = [];

  walk(parse(result.getLayer("shortcuts") ?? ""), {
    visit: "Rule",
    enter(rule) {
      const selector = generate(rule.prelude);
      const scope = this.atrule?.name === "starting-style" ? "@starting-style " : this.atrule?.name === "media" && this.atrule.prelude ? `@media ${generate(this.atrule.prelude)} ` : "";
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration" && declaration.property === property) {
          entries.push(`${scope}${selector}{${property}:${generate(declaration.value)}}`);
        }
      });
    },
  });

  return entries;
}

describe("component selector behavior", () => {
  it("preserves all twelve logical popover placements under compact names", async () => {
    expect(await declarations("popover-content--u", "position-area")).toEqual([".popover-content--u{position-area:block-start}"]);
    expect(await declarations("popover-content--us", "position-area")).toEqual([".popover-content--us{position-area:block-start span-inline-end}"]);
    expect(await declarations("popover-content--ue", "position-area")).toEqual([".popover-content--ue{position-area:block-start span-inline-start}"]);
    expect(await declarations("popover-content--e", "position-area")).toEqual([".popover-content--e{position-area:inline-end}"]);
    expect(await declarations("popover-content--eu", "position-area")).toEqual([".popover-content--eu{position-area:inline-end span-block-end}"]);
    expect(await declarations("popover-content--en", "position-area")).toEqual([".popover-content--en{position-area:inline-end span-block-start}"]);
    expect(await declarations("popover-content--n", "position-area")).toEqual([".popover-content--n{position-area:block-end}"]);
    expect(await declarations("popover-content--ns", "position-area")).toEqual([".popover-content--ns{position-area:block-end span-inline-end}"]);
    expect(await declarations("popover-content--ne", "position-area")).toEqual([".popover-content--ne{position-area:block-end span-inline-start}"]);
    expect(await declarations("popover-content--s", "position-area")).toEqual([".popover-content--s{position-area:inline-start}"]);
    expect(await declarations("popover-content--su", "position-area")).toEqual([".popover-content--su{position-area:inline-start span-block-end}"]);
    expect(await declarations("popover-content--sn", "position-area")).toEqual([".popover-content--sn{position-area:inline-start span-block-start}"]);
    expect(await declarations("popover-content--ue", "position-try")).toEqual([".popover-content--ue{position-try:flip-block}"]);
    expect(await declarations("popover-content--en", "position-try")).toEqual([".popover-content--en{position-try:flip-inline}"]);
  });

  it("gives the checkbox mark more inset without resizing its frame", async () => {
    expect(await declarations("checkbox", "padding")).toEqual([".checkbox{padding:calc(var(--spacing)*0.5)}"]);
    expect((await declarations("checkbox", "width")).filter((entry) => !entry.includes("::"))).toEqual([".checkbox{width:calc(var(--spacing)*4.5)}", "@media (min-width:768px) .checkbox{width:calc(var(--spacing)*4)}"]);
    expect((await declarations("checkbox", "height")).filter((entry) => !entry.includes("::"))).toEqual([".checkbox{height:calc(var(--spacing)*4.5)}", "@media (min-width:768px) .checkbox{height:calc(var(--spacing)*4)}"]);
  });

  it("centers the radio dot at paint time without changing its responsive inset", async () => {
    expect(await declarations("radio", "position")).toEqual([".radio::before{position:absolute}", ".radio{position:relative}"]);
    expect(await declarations("radio", "top")).toEqual([".radio::before{top:50%}"]);
    expect(await declarations("radio", "inset-inline-start")).toEqual([".radio::before{inset-inline-start:50%}"]);
    expect(await declarations("radio", "translate")).toEqual([".radio::before{translate:-50% -50%}", ".radio:where(:dir(rtl))::before{translate:50% -50%}"]);
    expect((await declarations("radio", "width")).filter((entry) => entry.includes("::before"))).toEqual([".radio::before{width:calc(100% - var(--spacing)*2)}", "@media (min-width:768px) .radio::before{width:calc(100% - var(--spacing)*1.75)}"]);
    expect((await declarations("radio", "height")).filter((entry) => entry.includes("::before"))).toEqual([".radio::before{height:calc(100% - var(--spacing)*2)}", "@media (min-width:768px) .radio::before{height:calc(100% - var(--spacing)*1.75)}"]);
  });

  it("resolves directional decorations from the subject rather than a dir ancestor", async () => {
    expect((await declarations("select", "background-position")).some((entry) => entry.startsWith(".select:where(:dir(rtl)){"))).toEqual(true);
    expect((await declarations("badge--link", "--T-translate-x")).some((entry) => entry.startsWith(".badge--link:where(:dir(rtl))::before{"))).toEqual(true);
    expect((await declarations("breadcrumb-item", "rotate")).some((entry) => entry.startsWith(".breadcrumb-item:where(:dir(rtl))::after{"))).toEqual(true);
    expect((await declarations("tooltip-content--top", "--T-translate-x")).some((entry) => entry.startsWith(".tooltip-content--top:where(:dir(rtl)){"))).toEqual(true);
  });

  it("keeps nested component parts outside an outer modifier's ownership", async () => {
    expect(await declarations("chat--end", "border-end-end-radius")).toEqual([":where(.chat--end)>.chat-bubble{border-end-end-radius:0}"]);
    expect(await declarations("swap--active", "opacity")).toEqual([".swap--active>.swap-on{opacity:100%}", ".swap--active>.swap-off{opacity:0%}"]);
    expect(await declarations("step-connector", "display")).toEqual([":where(.step:first-child>.step-row)>.step-connector{display:none}"]);
    expect((await declarations("timeline-start", "grid-area")).some((entry) => entry.startsWith(":where(.timeline--vertical>.timeline-item)>.timeline-start{"))).toEqual(true);
    expect(await declarations("card--side", "height")).toEqual([":where(.card--side)>.card-media img{height:100%}"]);
  });

  it("restores native rating inputs in forced colors without fading focus", async () => {
    expect(await declarations("rating", "appearance")).toEqual([":where(.rating)>input{appearance:none}", "@media (forced-colors:active) :where(.rating)>input{appearance:auto}"]);
    expect((await declarations("rating", "opacity")).some((entry) => entry.includes(":where(.rating)>:focus-visible") && entry.endsWith("{opacity:100%}"))).toEqual(true);
  });

  it("disables standalone motion transitions under reduced motion", async () => {
    expect(await declarations("transition-transform", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-transform{transition:none}"]);
    expect(await declarations("transition-all", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-all{transition:none}"]);
  });

  it("restores list markers and link affordances inside prose", async () => {
    const exclusion = ":not(:where([data-teacss-article-exclude],[data-teacss-article-exclude] *))";
    expect(await declarations("prose", "list-style-type")).toEqual([`:where(.prose ol)${exclusion}{list-style-type:decimal}`, `:where(.prose ul)${exclusion}{list-style-type:disc}`]);
    expect(await declarations("prose", "text-decoration-line")).toEqual([`:where(.prose a)${exclusion}{text-decoration-line:underline}`]);
  });

  it("reverses inline-end sheet entry and exit in RTL without displacing the open sheet", async () => {
    expect(await declarations("sheet--inline-end", "--T-translate-x")).toEqual([
      ".sheet--inline-end{--T-translate-x:100%}",
      ".sheet--inline-end:where(:dir(rtl)){--T-translate-x:-100%}",
      ".sheet--inline-end[open]{--T-translate-x:calc(var(--spacing) * 0)}",
      "@starting-style .sheet--inline-end[open]{--T-translate-x:100%}",
      "@starting-style .sheet--inline-end[open]:where(:dir(rtl)){--T-translate-x:-100%}",
    ]);
  });

  it("reverses inline-start sheet entry and exit in RTL without displacing the open sheet", async () => {
    expect(await declarations("sheet--inline-start", "--T-translate-x")).toEqual([
      ".sheet--inline-start{--T-translate-x:-100%}",
      ".sheet--inline-start:where(:dir(rtl)){--T-translate-x:100%}",
      ".sheet--inline-start[open]{--T-translate-x:calc(var(--spacing) * 0)}",
      "@starting-style .sheet--inline-start[open]{--T-translate-x:-100%}",
      "@starting-style .sheet--inline-start[open]:where(:dir(rtl)){--T-translate-x:100%}",
    ]);
  });

  it("matches the indicator's own direction with a zero-specificity base", async () => {
    expect(await declarations("indicator-item", "--T-translate-x")).toEqual([":where(.indicator-item){--T-translate-x:50%}", ":where(.indicator-item:dir(rtl)){--T-translate-x:-50%}"]);
  });

  it("keeps indicator start placement direction-aware without requiring a dir ancestor", async () => {
    expect(await declarations("indicator-item--start", "--T-translate-x")).toEqual([".indicator-item--start{--T-translate-x:-50%}", ".indicator-item--start:where(:dir(rtl)){--T-translate-x:50%}"]);
  });

  it("rotates collapse icons only for their owning root's open state", async () => {
    expect(await declarations("collapse-icon", "rotate")).toEqual([".collapse[data-open]>.collapse-title>.collapse-icon,.collapse[open]>.collapse-title>.collapse-icon{rotate:180deg}"]);
  });

  it("limits dropdown alignment modifiers to directly owned content", async () => {
    expect(await declarations("dropdown--end", "inset-inline-end")).toEqual([".dropdown--end>.dropdown-content{inset-inline-end:0}"]);
    expect(await declarations("dropdown--end", "inset-inline-start")).toEqual([".dropdown--end>.dropdown-content{inset-inline-start:auto}"]);
    expect(await declarations("dropdown--top", "top")).toEqual([".dropdown--top>.dropdown-content{top:auto}"]);
    expect(await declarations("dropdown--top", "bottom")).toEqual([".dropdown--top>.dropdown-content{bottom:100%}"]);
    expect(await declarations("dropdown--top", "margin-top")).toEqual([".dropdown--top>.dropdown-content{margin-top:0}"]);
    expect(await declarations("dropdown--top", "margin-bottom")).toEqual([".dropdown--top>.dropdown-content{margin-bottom:calc(var(--spacing)*1)}"]);
  });
});
