import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({
  presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()],
});

test("sheet combines geometry and motion while stopping transitions when hidden", async () => {
  const { css } = await generator.generate("sheet", { preflights: false });
  // Only a closed native dialog hides; a framework sheet without [open] stays laid out.
  expect(css).toContain("dialog.sheet:not([open]){display:none;}");
  expect(css).toMatch(/\.sheet\{[^}]*display:flex;/);
  expect(css).not.toContain(".sheet[open]{display:flex;}");
  expect(css).toContain("padding:calc(var(--spacing) * 6)");
  expect(css).toContain("position:fixed;flex-direction:column");
  expect(css).toMatch(/\.sheet\{[^}]*overflow-y:auto;/);
  expect(css).toMatch(/\.sheet\{[^}]*overscroll-behavior-y:contain;/);
  expect(css).toContain(".sheet[hidden]{transition:none;}");
});

test("sheet-motion exposes open-state transitions without imposing a layout or direction", async () => {
  const { css, matched } = await generator.generate("sheet-motion", { preflights: false });
  expect(matched.has("sheet-motion")).toEqual(true);
  expect(css.includes(".sheet-motion[open]")).toEqual(true);
  expect(css.includes("@starting-style")).toEqual(true);
  expect(css.includes("prefers-reduced-motion: reduce")).toEqual(true);
  expect(css.includes("display 150ms allow-discrete")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(false);
  expect(css.includes("position:")).toEqual(false);
  expect(css.includes("translate:")).toEqual(false);
});

test("sheet safe-area opt-in respects physical device edges without redefining placement", async () => {
  const { css, matched } = await generator.generate("sheet--safe-area", { preflights: false });
  expect(matched.has("sheet--safe-area")).toEqual(true);
  expect(css.includes(".sheet.sheet--safe-area")).toEqual(true);
  expect(css.includes("env(safe-area-inset-top)")).toEqual(true);
  expect(css.includes("env(safe-area-inset-right)")).toEqual(true);
  expect(css.includes("env(safe-area-inset-bottom)")).toEqual(true);
  expect(css.includes("env(safe-area-inset-left)")).toEqual(true);
  expect(css.includes("inset-inline-start:")).toEqual(false);
});

test("sheet entry and exit use the same 150ms discrete overlay transition", async () => {
  const { css } = await generator.generate("sheet-motion", { preflights: false });
  expect(css).toContain("opacity 150ms ease-out,translate 150ms ease-out,margin 150ms ease-out,display 150ms allow-discrete,overlay 150ms allow-discrete");
  expect(css).not.toContain("transition-duration:200ms");
});

for (const [side, margin] of [
  ["block-start", "margin-block-start"],
  ["block-end", "margin-block-end"],
  ["inline-start", "margin-inline-start"],
  ["inline-end", "margin-inline-end"],
] as const) {
  test(`sheet--${side} enters by its outer margin, which follows the writing mode`, async () => {
    const name = `sheet--${side}`;
    const { css } = await generator.generate(name, { preflights: false });
    expect(css.split(`.${name}{`)[1]?.split("}")[0]).toContain(`${margin}:calc(var(--spacing) * -1);`);
    expect(css).toContain(`.${name}[open]{${margin}:0;`);
    expect(css.split("@starting-style")[1]).toContain(`.${name}[open]{${margin}:calc(var(--spacing) * -1);`);
    expect(css).not.toContain("--T-translate-");
  });
}

for (const [side, axis, amount] of [
  ["top", "y", -1],
  ["bottom", "y", 1],
  ["left", "x", -1],
  ["right", "x", 1],
] as const) {
  test(`sheet--${side} uses one spacing unit for entry and exit while open stays in place`, async () => {
    const name = `sheet--${side}`;
    const { css } = await generator.generate(name, { preflights: false });
    expect(css.split(`.${name}{`)[1]?.split("}")[0]).toContain(`--T-translate-${axis}:calc(var(--spacing) * ${amount});`);
    expect(css).toContain(`.${name}[open]{--T-translate-${axis}:calc(var(--spacing) * 0);`);
    expect(css.split("@starting-style")[1]).toContain(`.${name}[open]{--T-translate-${axis}:calc(var(--spacing) * ${amount});`);
    expect(css).not.toMatch(/--T-translate-[xy]:-?100%/);
  });
}
