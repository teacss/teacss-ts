import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src/index";

const generatorPromise = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

async function declarations(input: string, property: string) {
  const generator = await generatorPromise;
  const result = await generator.generate(input, { preflights: false });
  const entries: string[] = [];
  walk(parse(result.css), {
    visit: "Rule",
    enter(rule) {
      const selector = generate(rule.prelude);
      rule.block.children.forEach((item) => {
        if (item.type === "Declaration" && item.property === property) entries.push(`${selector}{${property}:${generate(item.value)}}`);
      });
    },
  });
  return entries;
}

describe("site shortcuts", () => {
  it("registers only the approved structural family", async () => {
    const generator = await generatorPromise;
    const result = await generator.generate("site site-main site-section site-content site-intro site-grid site-cell site-rule site-node site-ruler site-hero", { preflights: false });
    expect(result.matched).toEqual(new Set(["site", "site-main", "site-section", "site-content", "site-intro", "site-grid", "site-cell", "site-rule"]));
  });

  it("uses minimum heights and lets main content grow", async () => {
    expect(await declarations("site", "min-height")).toEqual([".site{min-height:100svh}"]);
    expect(await declarations("site-main", "flex")).toEqual([".site-main{flex:1 1 0%}"]);
    expect(await declarations("site-intro", "min-height")).toEqual([".site-intro{min-height:calc(var(--spacing)*48)}"]);
    expect(await declarations("site site-main site-intro", "height")).toEqual([]);
    expect(await declarations("site-intro", "padding")).toEqual([".site-intro{padding:calc(var(--spacing)*6)}", ".site-intro{padding:calc(var(--spacing)*12)}"]);
  });

  it("keeps content in the shared centre track with local overridable defaults", async () => {
    const tracks = await declarations("site-section", "grid-template-columns");
    expect(tracks.length).toEqual(1);
    expect(tracks[0]?.includes("var(--site-content-width,80rem)")).toEqual(true);
    expect(tracks[0]?.includes("var(--site-gutter,clamp(1rem,calc(18.75vw - 6rem),3rem))")).toEqual(true);
    expect(await declarations("site-content", "grid-column")).toEqual([".site-content{grid-column:3}"]);
    expect(await declarations("site-content", "border-inline-start-width")).toEqual([".site-content::before{border-inline-start-width:1px}"]);
    expect(await declarations("site-content", "pointer-events")).toEqual([".site-content::after,.site-content::before{pointer-events:none}"]);
  });

  it("assigns shared grid borders to one owner without fixing column count", async () => {
    expect(await declarations("site-grid", "grid-template-columns")).toEqual([".site-grid{grid-template-columns:minmax(0,1fr)}"]);
    expect(await declarations("site-cell", "border-inline-start-width")).toEqual([]);
    expect(await declarations("site-cell", "border-color")).toEqual([".site-cell{border-color:inherit}"]);
    expect(await declarations("site-cell", "border-inline-end-width")).toEqual([".site-cell{border-inline-end-width:1px}"]);
    expect(await declarations("site-cell", "border-bottom-width")).toEqual([".site-cell{border-bottom-width:1px}"]);
    expect(await declarations("site-grid", "margin-bottom")).toEqual([":where(.site-section>.site-content)>.site-grid:last-child{margin-bottom:-1px}"]);
    expect(await declarations("site-grid", "border-top-width")).toEqual([".site-grid{border-top-width:1px}", ":where(.site-section>.site-content)>.site-grid:first-child{border-top-width:0px}"]);
    expect(await declarations("site-grid site-content", "overflow")).toEqual([]);
  });

  it("keeps utility overrides later than the preset", async () => {
    expect(await declarations("site-intro min-h:0", "min-height")).toEqual([".site-intro{min-height:calc(var(--spacing)*48)}", ".min-h\\:0{min-height:calc(var(--spacing)*0)}"]);
  });

  it("uses generatable classes in the site specimen", async () => {
    const source = readFileSync(new URL("../../../stories/official/components/site.stories.tsx", import.meta.url), "utf8");
    const strings = [...source.matchAll(/className="([^"]+)"|const (?:LINES|SURFACE|COPY|TITLE) = "([^"]+)"|className=\{`([^`]+)`\}/gu)].map((match) => (match[1] ?? match[2] ?? match[3] ?? "").replace(/\$\{[^}]+\}/gu, ""));
    const classes = [...new Set(strings.join(" ").split(/\s+/u).filter(Boolean))];
    const generator = await generatorPromise;
    const result = await generator.generate(classes.join(" "), { preflights: false });
    expect(classes.filter((name) => !result.matched.has(name))).toEqual([]);
  });
});
