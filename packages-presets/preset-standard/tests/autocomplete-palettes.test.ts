import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import type { Theme } from "../src/types";

const generator = await createGenerator<Theme>({ presets: [presetStandard()] });
const colors = generator.config.theme.colors as Record<string, unknown>;
const palettes = Object.keys(colors).filter((name) => Object.hasOwn(colors[name] as object, "500"));

test("a color value offers every palette", async () => {
  expect(palettes.length).toBe(39);
  const suggestions = await createAutocomplete(generator).suggest("bg-color:");
  expect(palettes.filter((name) => !suggestions.includes(`bg-color:${name}`))).toEqual([]);
});

test("a color value offers every palette of a theme with six times as many", async () => {
  const shades = ["000", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
  const palette = Object.fromEntries(shades.map((shade) => [shade, "oklch(0.5 0.1 200)"]));
  const colors = Object.fromEntries(Array.from({ length: 200 }, (_, index) => [`synthetic${index}`, palette]));
  const large = await createGenerator<Theme>({ presets: [presetStandard()], theme: { colors } });
  const largeColors = large.config.theme.colors as Record<string, unknown>;
  const largePalettes = Object.keys(largeColors).filter((name) => Object.hasOwn(largeColors[name] as object, "500"));
  expect(largePalettes.length).toBe(239);
  const autocomplete = createAutocomplete(large);
  const suggestions = await autocomplete.suggest("bg-color:");
  expect(largePalettes.filter((name) => !suggestions.includes(`bg-color:${name}`))).toEqual([]);
  expect(await autocomplete.suggest("bg-color:synthetic199-")).toEqual(shades.map((shade) => `bg-color:synthetic199-${shade}`));
});

test("enumeration reaches every palette", async () => {
  const enumerated = await createAutocomplete(generator).enumerate();
  expect(palettes.filter((name) => !enumerated.has(`bg-color:${name}`))).toEqual([]);
});
