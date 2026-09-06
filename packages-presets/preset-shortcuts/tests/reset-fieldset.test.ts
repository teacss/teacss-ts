import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

test("reset-fieldset removes only native group box spacing and minimum size", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });
  const { css, matched } = await generator.generate("reset-fieldset", { preflights: false });
  expect(matched.has("reset-fieldset")).toEqual(true);
  expect(css.includes("margin:0;")).toEqual(true);
  expect(css.includes("padding:0;")).toEqual(true);
  expect(css.includes("min-inline-size:calc(var(--spacing) * 0)")).toEqual(true);
  expect(css.includes("border-width:0px")).toEqual(true);
  expect(css.includes("display:")).toEqual(false);
  expect(css.includes("outline:")).toEqual(false);
  expect(css.includes("legend")).toEqual(false);
  expect(css.includes("disabled")).toEqual(false);
});
