import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

test("icon-crossfade offers motion-safe icon transitions without states, size or palette", async () => {
  const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
  const { css, matched } = await generator.generate("icon-crossfade", { preflights: false });
  expect(matched.has("icon-crossfade")).toEqual(true);
  expect(css.includes("display:flex")).toEqual(true);
  expect(css.includes("flex-shrink:0")).toEqual(true);
  expect(css.includes("pointer-events:none")).toEqual(true);
  expect(css.includes("@media (prefers-reduced-motion: no-preference)")).toEqual(true);
  expect(css.includes("transition-property:opacity;")).toEqual(true);
  expect(css.includes("filter")).toEqual(false);
  expect(css.includes("transition-timing-function:ease-out")).toEqual(true);
  expect(css.includes("transition-duration:150ms")).toEqual(true);
  expect(css.includes("opacity:0")).toEqual(false);
  expect(css.includes("scale:")).toEqual(false);
  expect(css.includes("width:")).toEqual(false);
  expect(css.includes("color:")).toEqual(false);
  expect(css.includes("data-copied")).toEqual(false);
});
