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
  it("restores native rating inputs in forced colors without fading focus", async () => {
    expect(await declarations("rating", "appearance")).toEqual([":where(.rating)>input{appearance:none}", "@media (forced-colors:active) :where(.rating)>input{appearance:auto}"]);
    expect((await declarations("rating", "opacity")).some((entry) => entry.includes(":where(.rating)>:focus-visible") && entry.endsWith("{opacity:100%}"))).toEqual(true);
  });

  it("disables standalone motion transitions under reduced motion", async () => {
    expect(await declarations("transition-transform", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-transform{transition:none}"]);
    expect(await declarations("transition-all", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-all{transition:none}"]);
  });

  it("restores list markers and link affordances inside prose", async () => {
    expect(await declarations("prose", "list-style-type")).toEqual([".prose ul{list-style-type:disc}", ".prose ol{list-style-type:decimal}"]);
    expect(await declarations("prose", "text-decoration-line")).toEqual([".prose a{text-decoration-line:underline}"]);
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
