import { describe, expect, test } from "bun:test";
import { cn } from "@teacss/classes";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { transform } from "lightningcss";
import { presetOfficial, shortcuts } from "../src";

function declarations(css: string) {
  const entries: { selector: string; property: string; value: string; important: boolean }[] = [];
  walk(parse(css), {
    visit: "Rule",
    enter(rule) {
      rule.block.children.forEach((item) => {
        if (item.type === "Declaration") entries.push({ selector: generate(rule.prelude), property: item.property, value: generate(item.value), important: !!item.important });
      });
    },
  });
  return entries;
}

const expected = { display: "flex", "flex-direction": "column", gap: "calc(var(--spacing)*4)", padding: "calc(var(--spacing)*4)" };
const oldNames = "look-ring@focus-visible look-ring@[&:has(>:is(input,textarea,select):focus-visible)] btn field-base popover-content popover-content--block-end dropdown-panel dropdown-panel--popover dropdown-panel--floating dropdown-content";

describe("overlay content contract", () => {
  test("emits only four content declarations, without surface, position or lifecycle", async () => {
    const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
    const { css, matched } = await generator.generate("overlay-content", { preflights: false });
    expect(matched).toEqual(new Set(["overlay-content"]));
    expect(declarations(css).map(({ selector }) => selector)).toEqual(Array(4).fill(".overlay-content"));
    expect(Object.fromEntries(declarations(css).map(({ property, value }) => [property, value]))).toEqual(expected);
    expect(css).not.toMatch(/@property|:popover-open|:has\(|\[hidden\]|@media|overflow|border|shadow|position|color|animation/u);
    const standard = await createGenerator({ presets: [presetStandard()] });
    expect((await standard.generate("overlay-content", { preflights: false })).css).toBe("");
  });

  test("keeps keyword and utility boundaries in Classes", () => {
    expect(cn("overlay-content", "overlay-content")).toBe("overlay-content");
    for (const other of ["stack-column", "surface-popup", "popover-content", "p:2", "gap:0", "d:grid"]) expect(cn("overlay-content", other)).toBe(`overlay-content ${other}`);
  });

  for (const preflight of [true, "on-demand", false] as const) {
    for (const outputToCssLayers of [false, true]) {
      test(`conditions, wrappers and unchanged defaults (${preflight}, layers=${outputToCssLayers})`, async () => {
        const official = presetOfficial();
        const create = (preset: Preset<Theme>) => createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, preset], outputToCssLayers, shortcuts: [["consumer-content", ["overlay-content"]]] });
        const actual = await create(official);
        const baseline = await create({ ...official, shortcuts: shortcuts.filter(([name]) => !["overlay-content", "look-ring-shadow", "look-ring-shadow-flat"].includes(String(name))) });
        expect((await actual.generate(oldNames)).css).toBe((await baseline.generate(oldNames)).css);
        for (const name of ["overlay-content", "consumer-content"]) {
          const { css } = await actual.generate(`${name}!@sm@hover`, { preflights: false });
          expect(css).toContain("@media (min-width: 768px)");
          expect(declarations(css)).toHaveLength(4);
          expect(declarations(css).every(({ important, selector }) => important && selector.includes(":hover"))).toBe(true);
          for (const minify of [false, true]) {
            const value = minify ? transform({ filename: "content.css", code: Buffer.from(css), minify: true }).code.toString() : css;
            expect(Object.fromEntries(declarations(value).map(({ property, value: leaf }) => [property, leaf]))).toEqual(expected);
          }
        }
        for (const shortcutImportant of ["", "!"]) {
          for (const utilityImportant of ["", "!"]) {
            const shortcut = `overlay-content${shortcutImportant}`;
            const utility = `p:2${utilityImportant} p-inline:3${utilityImportant} gap:0${utilityImportant} d:grid${utilityImportant}`;
            const { css } = await actual.generate(`${shortcut} ${utility}`, { preflights: false });
            expect((await actual.generate(`${utility} ${shortcut}`, { preflights: false })).css).toBe(css);
            const content = declarations(css).filter(({ selector }) => selector.startsWith(".overlay-content"));
            expect(content).toHaveLength(4);
            expect(content.every(({ important }) => important === !!shortcutImportant)).toBe(true);
            expect(declarations(css).some(({ property, value, important }) => property === "display" && value === "grid" && important === !!utilityImportant)).toBe(true);
          }
        }
      });
    }
  }
});
