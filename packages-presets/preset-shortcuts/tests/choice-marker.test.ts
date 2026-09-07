import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });

test("choice-marker reserves an in-flow slot and follows only its direct current parent", async () => {
  const { css, matched } = await generator.generate("choice-marker", { preflights: false });
  expect(matched.has("choice-marker")).toEqual(true);
  expect(css.includes("display:inline-flex")).toEqual(true);
  expect(css.includes("flex-shrink:0")).toEqual(true);
  expect(css.includes("opacity:0")).toEqual(true);
  expect(css.includes("pointer-events:none")).toEqual(true);
  expect(css.includes(":where([aria-current=true]) > .choice-marker{opacity:100%;}")).toEqual(true);
  expect(css.includes("width:calc(var(--spacing) * 4)")).toEqual(true);
  expect(css.includes("height:calc(var(--spacing) * 4)")).toEqual(true);
  expect(css.includes("position:absolute")).toEqual(false);
  expect(css.includes("color:")).toEqual(false);
  expect(css.includes("prefers-reduced-motion")).toEqual(true);
});
