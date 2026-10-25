import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { createAutocomplete } from "@teacss/autocomplete";
import { createGenerator } from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard } from "@teacss/preset-standard";
import { categories } from "../stories/standard/_vocab/categories.ts";

// Autocomplete reads a TypeScript generator's rule maps synchronously; tooling runs on TS.
const generatorPromise = createGenerator({ presets: [presetStandard()] }, { engine: "ts" });
// Shared across the enumerate-based tests: building the full suggestion index is
// the expensive part (~0.5s per fresh instance), so compute it once per run.
const autocompletePromise = generatorPromise.then((generator) => createAutocomplete(generator));
const enumeratedTokensPromise = autocompletePromise.then(async (autocomplete) => [...(await autocomplete.enumerate())]);
const standardPresetReadme = readFileSync(new URL("../packages-presets/preset-standard/README.md", import.meta.url), "utf8");
const standardReference = readFileSync(new URL("../skills/teacss/references/standard.md", import.meta.url), "utf8");
const propertyIndex = readFileSync(new URL("../skills/teacss/references/properties/index.md", import.meta.url), "utf8");

describe("article shortcut autocomplete", () => {
  it("suggests all three public article classes without leaking internal rules", async () => {
    const generator = await createGenerator({ presets: [presetOfficial()] }, { engine: "ts" });
    const autocomplete = createAutocomplete(generator);

    expect(await autocomplete.suggest("article")).toEqual(["article", "article-hans", "article-hant"]);
    expect(await autocomplete.suggest("article:")).toEqual([]);
    expect([...(await autocomplete.enumerate())].filter((token) => token.startsWith("article"))).toEqual(["article", "article-hans", "article-hant"]);
  });
});

describe("preset-standard autocomplete", () => {
  it("parses every standard template without silently dropping suggestions", async () => {
    const generator = await generatorPromise;
    const autocomplete = createAutocomplete(generator, { throwErrors: false });

    expect(autocomplete.errorCache.size).toEqual(0);
    expect((await autocomplete.suggest("animation-duration:")).includes("animation-duration:100ms")).toEqual(true);
    expect((await autocomplete.suggest("font-size:")).includes("font-size:1x")).toEqual(true);
    expect((await autocomplete.suggest("text-color:primary-0")).includes("text-color:primary-000")).toEqual(true);
    expect((await autocomplete.suggest("text-color:lime-0")).includes("text-color:lime-000")).toEqual(true);
    expect(await autocomplete.suggest("corner-shape:$")).toEqual(["corner-shape:$"]);
    expect(await autocomplete.suggest("grid-area:[")).toEqual(["grid-area:[1_/_3]"]);
    expect(await autocomplete.suggest("hsta")).toEqual([]);
    expect(await autocomplete.suggest("vsta")).toEqual([]);
    expect(await autocomplete.suggest("cent")).toEqual([]);
    expect(await autocomplete.suggest("inline-c")).toEqual([]);
    // The bare position keywords are retired: only the property:value form exists.
    for (const prefix of ["stat", "rela", "abso", "fixe", "stick"]) {
      expect(await autocomplete.suggest(prefix)).toEqual([]);
    }
    expect((await autocomplete.suggest("pos:")).includes("pos:absolute")).toEqual(true);
    expect(await autocomplete.suggest("trun")).toEqual([]);
    expect(await autocomplete.suggest("skel")).toEqual([]);
    expect(await autocomplete.suggest("csta")).toEqual([]);
    expect(await autocomplete.suggest("layout:")).toEqual([]);
    expect(await autocomplete.suggest("reset:")).toEqual([]);
    expect(await autocomplete.suggest("reset-")).toEqual([]);
    const numericVariants = await autocomplete.suggest("font-variant-numeric:");
    expect(numericVariants.includes("font-variant-numeric:normal")).toEqual(true);
    expect(numericVariants.includes("font-variant-numeric:ordinal")).toEqual(true);
    expect(numericVariants.includes("font-variant-numeric:normal-nums")).toEqual(false);
    expect(numericVariants.includes("font-variant-numeric:ordinal-nums")).toEqual(false);
    const decorationLines = await autocomplete.suggest("decoration-line:");
    expect(decorationLines.includes("decoration-line:line-through")).toEqual(true);
    expect(decorationLines.includes("decoration-line:strikeline")).toEqual(false);
    const grayscaleValues = await autocomplete.suggest("grayscale");
    const invertValues = await autocomplete.suggest("invert");
    const sepiaValues = await autocomplete.suggest("sepia");
    expect(grayscaleValues.includes("grayscale")).toEqual(false);
    expect(grayscaleValues.includes("grayscale:100")).toEqual(true);
    expect(invertValues.includes("invert")).toEqual(false);
    expect(invertValues.includes("invert:100")).toEqual(true);
    expect(sepiaValues.includes("sepia")).toEqual(false);
    expect(sepiaValues.includes("sepia:100")).toEqual(true);
    expect((await autocomplete.suggest("line-height:1")).includes("line-height:1")).toEqual(true);
    expect(await autocomplete.suggest("space-x-r")).toEqual(["space-x-reverse:on"]);
    expect(await autocomplete.suggest("space-y-r")).toEqual(["space-y-reverse:on"]);
    expect(await autocomplete.suggest("space-inline-r")).toEqual(["space-inline-reverse:on"]);
    expect(await autocomplete.suggest("space-block-r")).toEqual(["space-block-reverse:on"]);
    expect(await autocomplete.suggest("space-x:rev")).toEqual([]);
    expect(await autocomplete.suggest("line-height:none")).toEqual([]);
    expect(await autocomplete.suggest("box-shadow:n")).toEqual(["box-shadow:none"]);
    expect(await autocomplete.suggest("all:")).toEqual([]);
    expect(await autocomplete.suggest("hover:")).toEqual([]);
  });

  it("Standard completion contains only explicit declarations", async () => {
    const tokens = await enumeratedTokensPromise;
    expect(tokens.filter((token) => !token.includes(":"))).toEqual([]);
    for (const token of ["divide-x-width:1", "divide-y-width:1", "mask-g-conic:on", "mask-g-linear:on", "mask-g-radial:on", "space-inline-reverse:on", "space-block-reverse:on", "space-x-reverse:on", "space-y-reverse:on"]) {
      expect(tokens).toContain(token);
      expect(standardPresetReadme).toContain(token);
      expect(standardReference).toContain(token);
    }
  });

  it("documents every emitted completion prefix in the property reference", async () => {
    const generator = await generatorPromise;
    const documentedPrefixes = new Set([...propertyIndex.matchAll(/`([^`\s]+):`/g)].map((match) => match[1]));
    const missingPrefixes = new Set();

    for (const token of await enumeratedTokensPromise) {
      const separator = token.indexOf(":");
      if (separator < 1) continue;
      const prefix = token.slice(0, separator);
      if (documentedPrefixes.has(prefix) || missingPrefixes.has(prefix)) continue;
      const { css } = await generator.generate(token, { preflights: false });
      if (css) missingPrefixes.add(prefix);
    }

    expect([...missingPrefixes].sort()).toEqual([]);
  });

  it("keeps every published value prefix discoverable through autocomplete", async () => {
    const autocomplete = await autocompletePromise;
    const prefixes = [...new Set(Object.values(categories).flatMap((groups) => groups.flatMap((group) => (group.bare ? [] : group.prefixes))))].sort();
    const suggestions = await Promise.all(prefixes.map((prefix) => autocomplete.suggest(`${prefix}:`)));
    const missingPrefixes = prefixes.filter((_, index) => suggestions[index].length === 0);

    expect(missingPrefixes).toEqual([]);
  }, 15_000);

  it("keeps complete suggestions aligned with tokens that emit CSS", async () => {
    const generator = await generatorPromise;
    const autocomplete = await autocompletePromise;
    const completeSuggestions = (await enumeratedTokensPromise).filter((token) => !token.endsWith(":") && !token.endsWith(":[]") && !token.endsWith(":$") && !token.includes("<"));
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
