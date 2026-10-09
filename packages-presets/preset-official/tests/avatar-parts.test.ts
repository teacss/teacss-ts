import { expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });

test("avatar-image exposes the image layer without owning tone or loading logic", async () => {
  const { css, matched } = await generator.generate("avatar-image", { preflights: false });
  expect(matched.has("avatar-image")).toEqual(true);
  expect(css.includes("object-fit:cover")).toEqual(true);
  expect(css.includes("z-index:1")).toEqual(true);
  // Hiding a failed or loading image is the consumer's trigger, e.g. the native hidden attribute.
  expect(css.includes("data-avatar-hidden")).toEqual(false);
  expect(css.includes("border-radius:inherit")).toEqual(true);
  expect(css.includes("outline-color:")).toEqual(false);
});

test("ring groups opt in without changing legacy border groups", async () => {
  const { css, matched } = await generator.generate("avatar-group--ring", { preflights: false });
  expect(matched.has("avatar-group--ring")).toEqual(true);
  expect(css.includes(".avatar-group.avatar-group--ring > .avatar")).toEqual(true);
  expect(css.includes("border-width:0px")).toEqual(true);
  expect(css.includes("shadow-outline")).toEqual(true);
  expect(css.includes(".avatar:not([hidden]) ~ .avatar:not([hidden])")).toEqual(true);
  expect(css.includes(".avatar-group.avatar-group--ring > .avatar[hidden]")).toEqual(false);
  expect(css.includes("border-color:")).toEqual(false);
  const legacy = await generator.generate("avatar-group avatar", { preflights: false });
  expect(legacy.css.includes("border-width:2px")).toEqual(true);
  expect(legacy.css.includes("object-fit:cover")).toEqual(true);
  expect(legacy.css.includes("data-avatar-hidden")).toEqual(false);
});

test("ring color is supplied on the direct avatar rather than inherited from the group", async () => {
  const { css, matched } = await generator.generate("shadow-outline-color:neutral-100@[&_>_.avatar]", { preflights: false });
  expect(matched.size).toEqual(1);
  expect(css.includes(" > .avatar{")).toEqual(true);
  expect(css.includes("--T-shadow-outline-color:var(--color-neutral-100)")).toEqual(true);
});
