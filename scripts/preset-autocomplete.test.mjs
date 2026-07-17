import { describe, expect, it } from "bun:test";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { categories } from "../stories/_vocab/categories.ts";

describe("preset-standard autocomplete", () => {
  it("parses every standard template without silently dropping suggestions", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const autocomplete = createAutocomplete(generator, { throwErrors: false });

    expect(autocomplete.errorCache.size).toEqual(0);
    expect((await autocomplete.suggest("animation-duration:")).includes("animation-duration:100ms")).toEqual(true);
    expect((await autocomplete.suggest("font-size:")).includes("font-size:1x")).toEqual(true);
    expect(await autocomplete.suggest("corner-shape:$")).toEqual(["corner-shape:$"]);
    expect(await autocomplete.suggest("grid-area:[")).toEqual(["grid-area:[1_/_3]"]);
    expect(await autocomplete.suggest("reset:")).toEqual(["reset:inherit", "reset:initial", "reset:revert", "reset:revert-layer", "reset:unset"]);
    expect(await autocomplete.suggest("all:")).toEqual([]);
    expect(await autocomplete.suggest("hover:")).toEqual([]);
  });

  it("documents every emitted completion prefix in the generated vocabulary", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const autocomplete = createAutocomplete(generator);
    const documentedPrefixes = new Set(Object.values(categories).flatMap((groups) => groups.flatMap((group) => (group.bare ? [] : group.prefixes))));
    const missingPrefixes = new Set();

    for (const token of await autocomplete.enumerate()) {
      const separator = token.indexOf(":");
      if (separator < 1) continue;
      const prefix = token.slice(0, separator);
      if (documentedPrefixes.has(prefix) || missingPrefixes.has(prefix)) continue;
      const { css } = await generator.generate(token, { preflights: false });
      if (css) missingPrefixes.add(prefix);
    }

    expect([...missingPrefixes].sort()).toEqual([]);
  });

  it("keeps complete suggestions aligned with tokens that emit CSS", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const autocomplete = createAutocomplete(generator);
    const completeSuggestions = [...(await autocomplete.enumerate())].filter((token) => !token.endsWith(":") && !token.endsWith(":[]") && !token.endsWith(":$") && !token.includes("<"));
    const { matched } = await generator.generate(completeSuggestions, { preflights: false });
    const invalidSuggestions = [];

    for (const token of completeSuggestions) {
      if (matched.has(token)) continue;
      const continuations = await autocomplete.suggest(`${token}-`);
      if (continuations.some((suggestion) => suggestion.startsWith(`${token}-`))) continue;
      invalidSuggestions.push(token);
    }

    expect(invalidSuggestions.sort()).toEqual([]);
  }, 15_000);
});
