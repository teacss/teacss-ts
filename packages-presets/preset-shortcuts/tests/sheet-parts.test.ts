import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const generator = await createGenerator<Theme>({
  presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()],
  shortcuts: [
    [
      "legacy-sheet",
      "d:none d:flex@open pos:fixed m:0 max-w:none max-h:none flex-direction:column gap:8 scroll-y border-width:1 p:8 opacity:0 opacity:100@open opacity:0@open@starting transition:[opacity_150ms_ease-out,translate_150ms_ease-out,display_150ms_allow-discrete,overlay_150ms_allow-discrete] transition-duration:200@open transition:none@motion-reduce",
    ],
  ],
});

test("sheet keeps its complete default CSS when motion is extracted", async () => {
  const current = await generator.generate("sheet", { preflights: false });
  const legacy = await generator.generate("legacy-sheet", { preflights: false });
  expect(current.css).toEqual(legacy.css.replaceAll("legacy-sheet", "sheet"));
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
