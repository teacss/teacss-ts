import { describe, expect, it } from "bun:test";
import { cn, recipe } from "@teacss/classes";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { transform } from "lightningcss";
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
  it("keeps a native visible focus ring without imposing a palette or a trigger", async () => {
    expect(await declarations("look-ring", "outline-style")).toEqual([".look-ring{outline-style:auto}"]);
    expect(await declarations("look-ring", "outline-width")).toEqual([".look-ring{outline-width:2px}"]);
    expect(await declarations("look-ring", "outline-offset")).toEqual([".look-ring{outline-offset:2px}"]);
    expect(await declarations("look-ring", "outline-color")).toEqual([]);
  });

  it("changes only the perimeter offset between ring looks", async () => {
    expect(await declarations("look-ring-flat", "outline-offset")).toEqual([".look-ring-flat{outline-offset:0px}"]);
    expect(await declarations("look-ring-inset", "outline-offset")).toEqual([".look-ring-inset{outline-offset:-2px}"]);
    expect(await declarations("look-ring-inset", "outline-width")).toEqual([".look-ring-inset{outline-width:2px}"]);
  });

  it("draws the ring only under the consumer's trigger", async () => {
    const generator = await generatorPromise;
    const { css } = await generator.generate("look-ring@focus-visible look-ring-shadow@focus-within", { preflights: false, minify: true });
    for (const declaration of ["outline-style:auto", "outline-width:2px", "outline-offset:2px"]) expect(css).toContain(`.look-ring\\@focus-visible:focus-visible{${declaration};}`);
    expect(css).toContain(".look-ring-shadow\\@focus-within:focus-within{outline-style:none;}");
    expect(css).toMatch(/@media \(forced-colors: active\)\{\.look-ring-shadow\\@focus-within:focus-within\{[^}]*outline-color:Highlight/u);
  });

  for (const [name, offset] of [
    ["look-ring-shadow", "1px"],
    ["look-ring-shadow-flat", "0px"],
  ] as const) {
    it(`${name} replaces the outline with a shadow ring and restores a system outline`, async () => {
      const generator = await generatorPromise;
      const { css, matched } = await generator.generate(name, { preflights: false });
      expect(matched).toEqual(new Set([name]));
      expect(await declarations(name, "outline-style")).toEqual([`.${name}{outline-style:none}`, `.${name}{outline-style:solid}`]);
      expect(await declarations(name, "outline-width")).toEqual([`.${name}{outline-width:2px}`]);
      expect(await declarations(name, "outline-offset")).toEqual([`.${name}{outline-offset:${offset}}`]);
      expect(await declarations(name, "outline-color")).toEqual([`.${name}{outline-color:Highlight}`]);
      expect(await declarations(name, "--T-shadow-outline-offset-width")).toEqual([`.${name}{--T-shadow-outline-offset-width:${offset}}`]);
      expect(css).toContain("@media (forced-colors: active)");
      expect(css).toContain("calc(2px + var(--T-shadow-outline-offset-width, 0px))");
      expect(css).not.toMatch(/:has\(|:focus|forced-color-adjust/u);
      expect(await declarations(name, "--T-shadow")).toEqual([]);
      expect(await declarations(name, "--T-shadow-outline-color")).toEqual([]);
      expect(await declarations(name, "--T-shadow-outline-offset-color")).toEqual([]);
      for (const property of ["--T-shadow-outline-shadow", "--T-shadow-outline-color", "--T-shadow-outline-offset-width", "--T-shadow-outline-offset-color"]) {
        expect(css).toContain(`@property ${property}{`);
      }
      expect(css.match(/inherits:false/g)).toHaveLength(4);
    });
  }

  it("keeps shadow modes opaque to cn and local recipes choose one mode", () => {
    expect(cn("look-ring-shadow@focus-visible", "look-ring-shadow-flat@focus-visible")).toBe("look-ring-shadow@focus-visible look-ring-shadow-flat@focus-visible");
    const control = recipe({ defaults: "btn", variants: { focus: { spaced: "look-ring-shadow@focus-visible", flat: "look-ring-shadow-flat@focus-visible" } } });
    expect(control({ focus: "flat" })).toBe("btn look-ring-shadow-flat@focus-visible");
    expect(control({ focus: "spaced" })).toBe("btn look-ring-shadow@focus-visible");
  });

  for (const preflight of [true, "on-demand", false] as const) {
    for (const outputToCssLayers of [false, true]) {
      it(`keeps focus conditions and noninherited slots through compression (${preflight}/${outputToCssLayers})`, async () => {
        const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, presetOfficial()], outputToCssLayers });
        const group = "{look-ring-shadow@focus-visible;shadow:1x;inset-shadow:1x}@sm";
        const { css, matched } = await generator.generate(group);
        expect(matched.has("look-ring-shadow@focus-visible@sm")).toBe(true);
        for (const optimized of [css, transform({ filename: "focus.css", code: Buffer.from(css), minify: true }).code.toString()]) {
          const declarations: string[] = [];
          walk(parse(optimized), {
            visit: "Declaration",
            enter(node) {
              declarations.push(`${node.property}:${generate(node.value)}`);
            },
          });
          expect(declarations).toContain("outline-style:none");
          expect(declarations.some((value) => value === "outline-style:solid" || /^outline:2px solid highlight$/iu.test(value))).toBe(true);
          expect(declarations.some((value) => value === "outline-color:Highlight" || /^outline:2px solid highlight$/iu.test(value))).toBe(true);
          expect(declarations.filter((value) => value === "inherits:false")).toHaveLength(8);
          expect(optimized).not.toContain(".look-ring-shadow-flat");
        }
      });
    }
  }

  it("preserves the ring composer under outer conditions, importance and consumer wrappers", async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()], shortcuts: [["consumer-focus", ["look-ring-shadow@focus-visible"]]] });
    const { css } = await generator.generate("consumer-focus!@sm@hover shadow:1x inset-shadow:1x", { preflights: false });
    expect(css).toContain("@media (min-width: 768px)");
    expect(css).toContain("@media (forced-colors: active)");
    expect(css).toContain(":focus-visible");
    expect(css).toContain(":hover");
    expect(css).toMatch(/outline-style:none\s*!important/u);
    expect(css).toMatch(/outline-color:Highlight\s*!important/u);
    for (const slot of ["--T-inset-shadow", "--T-inset-shadow-outline-shadow", "--T-shadow-outline-shadow", "--T-shadow"]) expect(css).toContain(`var(${slot},`);
    const standard = await createGenerator({ presets: [presetStandard()] });
    expect((await standard.generate("look-ring-shadow look-ring-shadow-flat", { preflights: false })).matched).toEqual(new Set());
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
