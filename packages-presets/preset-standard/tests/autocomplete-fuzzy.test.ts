import { expect, test } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src/index";
import type { Theme } from "../src/types";

const generator = await createGenerator<Theme>({ presets: [presetStandard()] });

function colorValues(colors: Record<string, unknown>, path = ""): string[] {
  const values: string[] = [];
  for (const [key, value] of Object.entries(colors)) {
    if (key.startsWith("_") || key === "DEFAULT" || value == null) continue;
    const name = path ? `${path}-${key}` : key;
    if (typeof value !== "object" || Array.isArray(value)) values.push(name);
    else {
      if ((value as Record<string, unknown>).DEFAULT != null) values.push(name);
      values.push(...colorValues(value as Record<string, unknown>, name));
    }
  }
  return values;
}

function byLengthThenCodeUnits(first: string, second: string) {
  return first.length - second.length || (first < second ? -1 : first > second ? 1 : 0);
}

test("fuzzy matching lists every color value of a color property first, shortest first", async () => {
  const values = colorValues(generator.config.theme.colors as Record<string, unknown>)
    .map((value) => `bg-color:${value}`)
    .sort(byLengthThenCodeUnits);
  const suggestions = await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("bg-color:");
  expect(suggestions.slice(0, values.length)).toEqual(values);
});

test("fuzzy matching fills a color property's list from a theme with six times as many palettes", async () => {
  const shades = ["000", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
  const palette = Object.fromEntries(shades.map((shade) => [shade, "oklch(0.5 0.1 200)"]));
  const colors = Object.fromEntries(Array.from({ length: 200 }, (_, index) => [`synthetic${index}`, palette]));
  const large = await createGenerator<Theme>({ presets: [presetStandard()], theme: { colors } });
  const values = colorValues(large.config.theme.colors as Record<string, unknown>)
    .map((value) => `bg-color:${value}`)
    .sort(byLengthThenCodeUnits);
  expect(await createAutocomplete(large, { matchType: "fuzzy" }).suggest("bg-color:")).toEqual(values.slice(0, 1_000));
});

test("fuzzy matching offers a padding value on every side", async () => {
  const sides = ["x", "y", "inline", "block", "s", "e", "u", "n", "t", "r", "b", "l"];
  const suggestions = await createAutocomplete(generator, { matchType: "fuzzy" }).suggest("p:1");
  expect(["p:1", "p:12", ...sides.map((side) => `p-${side}:1`)].filter((value) => !suggestions.includes(value))).toEqual([]);
});
