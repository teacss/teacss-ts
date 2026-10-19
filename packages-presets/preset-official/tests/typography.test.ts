import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generatorPromise = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const names = ["label", "prose", "heading"].flatMap((family) => Array.from({ length: 9 }, (_, index) => [`${family}-${index + 1}x`, `${family}-${index + 1}x-mono`]).flat());
const heights = {
  label: [16, 20, 24, 26, 28, 30, 36, 40, 60],
  prose: [20, 22, 26, 28, 30, 32, 36, 44, 68],
  heading: [16, 20, 24, 24, 28, 30, 36, 40, 60],
};

function declarations(css: string) {
  const entries: [string, string, boolean][] = [];
  walk(parse(css), {
    visit: "Declaration",
    enter(node) {
      entries.push([node.property, generate(node.value), !!node.important]);
    },
  });
  return entries.sort(([left], [right]) => left.localeCompare(right));
}

describe("Official numbered typography", () => {
  it("emits all 54 fixed role geometries and strong weights without responsive sizing", async () => {
    const generator = await generatorPromise;
    for (const family of ["label", "prose", "heading"] as const) {
      for (let step = 1; step <= 9; step++) {
        for (const mono of [false, true]) {
          const token = `${family}-${step}x${mono ? "-mono" : ""}`;
          const result = await generator.generate(token, { preflights: false });
          expect(result.matched).toEqual(new Set([token]));
          const actual = declarations(result.css);
          expect(actual).toContainEqual(["font-size", `var(--font-size-${step}x)`, false]);
          expect(actual).toContainEqual(["letter-spacing", `var(--letter-spacing-${step}x)`, false]);
          expect(actual).toContainEqual(["line-height", `${heights[family][step - 1]! / 16}rem`, false]);
          expect(actual).toContainEqual(["font-weight", `var(--font-weight-${family === "heading" ? 6 : 4}x)`, false]);
          expect(result.css).toContain(`strong`);
          expect(actual).toContainEqual(["font-weight", `var(--font-weight-${family === "heading" ? 7 : 6}x)`, false]);
          if (mono) expect(actual).toContainEqual(["font-family", "var(--font-family-mono)", false]);
          expect(result.css).not.toContain("@media");
        }
      }
    }
  });

  it("rejects removed typography names without aliases", async () => {
    const removed = [...Array.from({ length: 9 }, (_, i) => `text-${i + 1}x`), "text-control", "text-label", "text-body", "text-caption", "text-dense", "text-description", "text-eyebrow", "text-field", "prose", "prose-hans", "prose-hant"];
    expect((await (await generatorPromise).generate(removed.join(" "), { preflights: false })).matched).toEqual(new Set());
  });

  it("keeps ownership in Official and rejects numbers outside the registered scale", async () => {
    const standard = await createGenerator({ presets: [presetStandard()] });
    expect((await standard.generate(names.join(" "), { preflights: false })).matched).toEqual(new Set());
    const generator = await generatorPromise;
    expect((await generator.generate("label-0x label-10x prose-0x prose-10x heading-0x heading-10x", { preflights: false })).matched).toEqual(new Set());
  });

  it("keeps size and tracking theme overrides live", async () => {
    const generator = await createGenerator<Theme>({
      presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()],
      theme: { fontSize: { "3x": "1.25rem" }, letterSpacing: { "3x": "0.02em" } },
    });
    const { css } = await generator.generate("label-3x");
    expect(css).toContain("--font-size-3x:1.25rem");
    expect(css).toContain("--letter-spacing-3x:0.02em");
    expect(css).not.toContain("--font-size-2x:");
  });

  it("applies suffix conditions and importance to every declaration without an implicit breakpoint", async () => {
    const generator = await generatorPromise;
    for (const name of names) {
      const token = `${name}!@sm@hover`;
      const { css, matched } = await generator.generate(token, { preflights: false });
      expect(matched).toEqual(new Set([token]));
      expect(css).toContain("@media (min-width: 768px)");
      expect(css).toContain(":hover{");
      expect(declarations(css)).toHaveLength(name.endsWith("-mono") ? 6 : 5);
      expect(declarations(css).every(([, , important]) => important)).toBe(true);
    }
  });
});

it("keeps stat values within the application heading scale with tabular figures", async () => {
  const { css } = await (await generatorPromise).generate("stat-value", { preflights: false });
  expect(declarations(css)).toContainEqual(["font-size", "var(--font-size-6x)", false]);
  expect(declarations(css)).toContainEqual(["line-height", "1.875rem", false]);
  expect(declarations(css)).toContainEqual(["font-variant-numeric", "tabular-nums", false]);
  expect(css).not.toContain("@media");
  expect(css).not.toContain("font-family-mono");
});
