import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";

const generator = await createGenerator({ presets: [presetStandard()] });
const colors = generator.config.theme.colors as Record<string, unknown>;
const palettes = Object.keys(colors).filter((name) => Object.hasOwn(colors[name] as object, "500"));

test("a color value offers every palette", async () => {
  expect(palettes.length).toBe(39);
  const suggestions = await createAutocomplete(generator).suggest("bg-color:");
  expect(palettes.filter((name) => !suggestions.includes(`bg-color:${name}`))).toEqual([]);
});

test("enumeration reaches every palette", async () => {
  const enumerated = await createAutocomplete(generator).enumerate();
  expect(palettes.filter((name) => !enumerated.has(`bg-color:${name}`))).toEqual([]);
});
