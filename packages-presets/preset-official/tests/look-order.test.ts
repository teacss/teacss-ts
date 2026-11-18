import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
const css = async (tokens: string[]) => (await generator.generate(tokens, { preflights: false, minify: true })).css;

it("a look comes after the component it is added to (teacss-rs#863)", async () => {
  const sheet = await css(["input", "faded@disabled"]);
  const component = sheet.indexOf(".input:disabled");
  const look = sheet.indexOf(".faded\\@disabled:disabled");
  expect(component).toBeGreaterThanOrEqual(0);
  expect(look).toBeGreaterThan(component);
});

it("looks keep their old name order among themselves", async () => {
  // Rules order by member utility, so compare looks that set the same property.
  const shown = await css(["shown", "faded"]);
  expect(shown.indexOf(".shown{opacity:100%;}")).toBeGreaterThan(shown.indexOf(".faded{opacity:0%;}"));
  const faded = await css(["faded", "dimmed"]);
  expect(faded.indexOf(".faded{opacity:0%;}")).toBeGreaterThan(faded.indexOf(".dimmed{opacity:64%;}"));
});

it("the old look- names match nothing", async () => {
  expect((await generator.generate(["look-ring", "look-dimmed", "look-shown"], { preflights: false })).matched).toEqual(new Set());
});
