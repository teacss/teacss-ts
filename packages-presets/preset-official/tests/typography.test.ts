import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src";

const generatorPromise = createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const names = ["text", "heading"].flatMap((family) => Array.from({ length: 9 }, (_, index) => `${family}-${index + 1}x`));
const headingLineHeights = ["var(--line-height-1x)", "calc(var(--spacing)*4.5)", "calc(var(--spacing)*5.5)", "var(--line-height-3x)", "var(--line-height-4x)", "var(--line-height-6x)", "var(--line-height-7x)", "var(--line-height-8x)", "var(--line-height-9x)"];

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
  it("emits just the fixed size, tracking and role line height for all eighteen steps", async () => {
    const generator = await generatorPromise;
    for (const family of ["text", "heading"]) {
      for (let step = 1; step <= 9; step++) {
        const token = `${family}-${step}x`;
        const result = await generator.generate(token, { preflights: false });
        expect(result.matched).toEqual(new Set([token]));
        expect(declarations(result.css)).toEqual([
          ["font-size", `var(--font-size-${step}x)`, false],
          ["letter-spacing", `var(--letter-spacing-${step}x)`, false],
          ["line-height", family === "text" ? `var(--line-height-${step}x)` : headingLineHeights[step - 1], false],
        ]);
        expect(result.css).not.toContain("@media");
      }
    }
  });

  it("keeps ownership in Official and rejects numbers outside the registered scale", async () => {
    const standard = await createGenerator({ presets: [presetStandard()] });
    expect((await standard.generate(names.join(" "), { preflights: false })).matched).toEqual(new Set());
    const generator = await generatorPromise;
    expect((await generator.generate("text-0x text-10x heading-0x heading-10x", { preflights: false })).matched).toEqual(new Set());
  });

  it("emits only the requested shortcut and its on-demand variable dependencies", async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()] });
    expect((await generator.generate("", { preflights: false })).getLayer("shortcuts")).toBe("");
    const { css } = await generator.generate("text-3x");
    for (const variable of ["--font-size-3x:1rem", "--letter-spacing-3x:0em", "--line-height-3x:1.5rem"]) expect(css).toContain(variable);
    for (const unused of [".text-2x", ".heading-3x", "--font-size-2x:", "--line-height-2x:", "--letter-spacing-2x:"]) expect(css).not.toContain(unused);
    const heading = await generator.generate("heading-2x");
    expect(declarations(heading.getLayer("shortcuts") ?? "")).toContainEqual(["line-height", "calc(var(--spacing)*4.5)", false]);
    expect(heading.css).toContain("--spacing:calc(0.25rem * var(--scaling, 1))");
    expect(heading.css).not.toContain("--line-height-2x:");
  });

  it("keeps authored theme values live through the referenced variables", async () => {
    const generator = await createGenerator<Theme>({
      presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()],
      theme: { fontSize: { "3x": "1.25rem" }, lineHeight: { "3x": "1.75rem" }, letterSpacing: { "3x": "0.02em" } },
    });
    const { css } = await generator.generate("text-3x heading-4x");
    expect(css).toContain("--font-size-3x:1.25rem");
    expect(css).toContain("--line-height-3x:1.75rem");
    expect(css).toContain("--letter-spacing-3x:0.02em");
    expect(css).toContain("line-height:var(--line-height-3x)");
  });

  it("applies suffix conditions and importance to every declaration without an implicit breakpoint", async () => {
    const generator = await generatorPromise;
    for (const name of names) {
      const token = `${name}!@sm@hover`;
      const { css, matched } = await generator.generate(token, { preflights: false });
      expect(matched).toEqual(new Set([token]));
      expect(css).toContain("@media (min-width: 768px)");
      expect(css).toContain(":hover{");
      expect(declarations(css)).toHaveLength(3);
      expect(declarations(css).every(([, , important]) => important)).toBe(true);
    }
  });
});
