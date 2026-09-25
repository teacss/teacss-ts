import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("color-input exposes a native square picker without owning its palette or focus", async () => {
  const { css, matched } = await generator.generate("color-input", { preflights: false });
  expect(matched.has("color-input")).toEqual(true);
  expect(css.includes("appearance:auto")).toEqual(true);
  expect(css.includes("box-sizing:border-box")).toEqual(true);
  expect(css.includes("vertical-align:middle")).toEqual(true);
  expect(css.includes(":is( .color-input ):where(:not([hidden])){display:inline-block;")).toEqual(true);
  expect(css.includes(".color-input[hidden]")).toEqual(false);
  expect(css.includes(".color-input:disabled")).toEqual(true);
  expect(css.includes('.color-input[aria-disabled="true"]')).toEqual(true);
  expect(css.includes("background-color:")).toEqual(false);
  expect(css.includes("outline:")).toEqual(false);
  expect(css.includes("outline-style:")).toEqual(false);
});

test("color swatches use separate engine selectors with no synthetic replacement", async () => {
  const { css } = await generator.generate("color-input", { preflights: false });
  expect(css.includes(".color-input::-webkit-color-swatch-wrapper{padding:0;")).toEqual(true);
  expect(css.includes(".color-input::-webkit-color-swatch{")).toEqual(true);
  expect(css.includes(".color-input::-moz-color-swatch{")).toEqual(true);
  expect(css.includes("border-radius:")).toEqual(true);
  expect(css.includes("content:")).toEqual(false);
  expect(css.includes("pointer-events:none")).toEqual(false);
});
