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
  expect(css).toContain("padding:calc(var(--spacing) * 8)");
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
