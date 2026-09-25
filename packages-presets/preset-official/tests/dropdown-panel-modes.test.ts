import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("popover panel mode requires its base and reads native popover state", async () => {
  const { css, matched } = await generator.generate("dropdown-panel--popover", { preflights: false });
  expect(matched.has("dropdown-panel--popover")).toEqual(true);
  expect(css.includes(".dropdown-panel.dropdown-panel--popover")).toEqual(true);
  expect(css.includes(":popover-open")).toEqual(true);
  expect(css.includes("display:none")).toEqual(true);
  expect(css.includes("display:grid")).toEqual(true);
  expect(css.includes("position:fixed")).toEqual(true);
  expect(css.includes("inset:auto")).toEqual(true);
  expect(css.includes("outline:")).toEqual(false);
});

test("floating panel mode reads hidden state without deciding position", async () => {
  const { css, matched } = await generator.generate("dropdown-panel--floating", { preflights: false });
  expect(matched.has("dropdown-panel--floating")).toEqual(true);
  expect(css.includes(":is( .dropdown-panel.dropdown-panel--floating ):where(:not([hidden]))")).toEqual(true);
  expect(css.includes("display:grid")).toEqual(true);
  expect(css.includes("display:none")).toEqual(false);
  expect(css.includes("position:")).toEqual(false);
  expect(css.includes(":popover-open")).toEqual(false);
});

test("placement-free base stays independent of both visibility modes", async () => {
  const { css } = await generator.generate("dropdown-panel", { preflights: false });
  expect(css.includes("display:")).toEqual(false);
  expect(css.includes("position:")).toEqual(false);
  expect(css.includes("border-width:1px")).toEqual(true);
  expect(css.includes("overscroll-behavior:contain")).toEqual(true);
  expect(css.includes("border-color:")).toEqual(false);
});
