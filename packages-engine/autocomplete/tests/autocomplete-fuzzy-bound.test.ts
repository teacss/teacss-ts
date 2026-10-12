import { expect, mock, test } from "bun:test";
import * as fzf from "fzf";

// Records how many candidates each fuzzy index receives; matching behavior is unchanged.
const indexedSizes: number[] = [];
class CountingFzf<List extends readonly unknown[]> extends fzf.Fzf<List> {
  constructor(...parameters: ConstructorParameters<typeof fzf.Fzf<List>>) {
    indexedSizes.push(parameters[0].length);
    super(...parameters);
  }
}
mock.module("fzf", () => ({ ...fzf, Fzf: CountingFzf }));

// Kept in its own file so the fzf module mock cannot reach other autocomplete tests.
test("bounds function-provided candidates before fuzzy indexing", async () => {
  const { createAutocomplete } = await import("@teacss/autocomplete");
  const { createGenerator } = await import("@teacss/core");
  const suffix = "x".repeat(64);
  const values = Array.from({ length: 250_000 }, (_, index) => `item:${index.toString().padStart(6, "0")}-${suffix}`);
  const generator = await createGenerator({
    autocomplete: {
      templates: [(input) => (input === "it" ? values : [])],
    },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });

  expect((await autocomplete.suggest("it")).length).toEqual(1_000);
  // Indexing every candidate was the regression; the aggregate fuzzy budget caps an index at 15,000.
  expect(indexedSizes.length).toBeGreaterThan(0);
  expect(Math.max(...indexedSizes)).toBeLessThanOrEqual(15_000);
}, 10_000);
