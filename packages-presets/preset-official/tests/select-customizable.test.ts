import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("customizable select is opt-in, capability gated and single-row only", async () => {
  const { css, matched } = await generator.generate("select--customizable", { preflights: false });
  expect(matched.has("select--customizable")).toEqual(true);
  expect(css.includes("@supports (appearance:base-select)")).toEqual(true);
  expect(css.includes("@media not (forced-colors: active)")).toEqual(true);
  expect(css.includes("select.select.select--customizable:not([multiple]):not([size])")).toEqual(true);
  expect(css.includes("::picker(select)")).toEqual(true);
  expect(css.includes("appearance:base-select")).toEqual(true);
  const base = await generator.generate("select", { preflights: false });
  expect(base.css.includes("base-select")).toEqual(false);
});

test("custom picker keeps native focus and marks and takes the surface-menu values", async () => {
  const { css } = await generator.generate("select--customizable", { preflights: false });
  expect(css.includes("max-height:min(20rem,calc(100% - 1rem))")).toEqual(true);
  expect(css.includes("position-area:")).toEqual(false);
  expect(css.includes("position-try:")).toEqual(false);
  expect(css.includes("> button > selectedcontent")).toEqual(true);
  expect(css.includes("> optgroup > option")).toEqual(true);
  expect(css.includes("overflow-wrap:anywhere")).toEqual(true);
  expect(css.includes("background-image:none")).toEqual(true);
  expect(css.includes("outline-style:none")).toEqual(false);
  expect(css.includes("::checkmark")).toEqual(false);
  // teacss-rs#868: the picker takes the surface-menu values.
  expect(css.includes("background-color:")).toEqual(true);
  expect(css.includes("border-color:")).toEqual(true);
});
