import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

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

describe("reusable accessibility fragments", () => {
  it("keeps a native visible focus ring without imposing a palette", async () => {
    expect(await declarations("focus-ring", "outline-style")).toEqual([".focus-ring:focus-visible{outline-style:auto}"]);
    expect(await declarations("focus-ring", "outline-width")).toEqual([".focus-ring:focus-visible{outline-width:2px}"]);
    expect(await declarations("focus-ring", "outline-offset")).toEqual([".focus-ring:focus-visible{outline-offset:2px}"]);
    expect(await declarations("focus-ring", "outline-color")).toEqual([]);
  });

  it("changes only the perimeter offset with explicit modifiers", async () => {
    expect(await declarations("focus-ring--flat", "outline-offset")).toEqual([".focus-ring.focus-ring--flat:focus-visible{outline-offset:0px}"]);
    expect(await declarations("focus-ring--inset", "outline-offset")).toEqual([".focus-ring.focus-ring--inset:focus-visible{outline-offset:-2px}"]);
  });
});

describe("native disclosure fragments", () => {
  it("removes native markers without supplying title spacing", async () => {
    expect(await declarations("collapse-marker-reset", "list-style-type")).toEqual([".collapse-marker-reset{list-style-type:none}"]);
    expect(await declarations("collapse-marker-reset", "display")).toEqual([".collapse-marker-reset::-webkit-details-marker{display:none}"]);
    expect(await declarations("collapse-marker-reset", "padding")).toEqual([]);
  });

  it("reads a chevron's own native disclosure instead of any open ancestor", async () => {
    expect((await declarations("collapse-chevron", "rotate")).includes("details[open]>summary.collapse-chevron::after{rotate:225deg}")).toEqual(true);
  });

  it("gates native interpolation and keeps reduced motion static", async () => {
    const generator = await generatorPromise;
    const result = await generator.generate("collapse-motion", { preflights: false });
    expect(result.css.includes("@supports (interpolate-size:allow-keywords)")).toEqual(true);
    expect(result.css.includes("prefers-reduced-motion: no-preference")).toEqual(true);
    expect(result.css.includes("::details-content")).toEqual(true);
    expect(await declarations("collapse-motion", "display")).toEqual([]);
    expect(await declarations("collapse-motion", "grid-template-rows")).toEqual([]);
  });
});

describe("grid input shells", () => {
  it("adds an opt-in three-track layout without changing the inline shell", async () => {
    expect(await declarations("input-shell--grid", "grid-template-columns")).toEqual([".input-shell.input-shell--grid{grid-template-columns:auto minmax(0,1fr) auto}"]);
    expect(await declarations("input-shell--grid", "grid-template-rows")).toEqual([".input-shell.input-shell--grid{grid-template-rows:auto auto auto}"]);
    expect(await declarations("input-shell", "grid-template-columns")).toEqual([]);
  });

  it("owns only direct native controls and does not suppress their focus", async () => {
    expect((await declarations("input-shell--grid", "grid-column-start")).includes(".input-shell.input-shell--grid>:is(input,textarea){grid-column-start:2}")).toEqual(true);
    expect(await declarations("input-shell--grid", "outline-style")).toEqual([]);
  });

  it("places affixes on explicit logical edges", async () => {
    expect(await declarations("input-affix--inline-start", "--teacss-official-affix-area")).toEqual([".input-affix--inline-start{--teacss-official-affix-area:2 / 1 / auto / auto}"]);
    expect(await declarations("input-affix--inline-end", "--teacss-official-affix-area")).toEqual([".input-affix--inline-end{--teacss-official-affix-area:2 / 3 / auto / auto}"]);
    expect(await declarations("input-affix--block-start", "--teacss-official-affix-area")).toEqual([".input-affix--block-start{--teacss-official-affix-area:1 / 1 / auto / -1}"]);
    expect(await declarations("input-affix--block-end", "--teacss-official-affix-area")).toEqual([".input-affix--block-end{--teacss-official-affix-area:3 / 1 / auto / -1}"]);
  });
});
