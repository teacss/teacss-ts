import { expect, test } from "bun:test";
import type { TeacssGenerator } from "@teacss/core";
import { createFuzzyRanking, scoreFuzzyMatch } from "../src/fuzzy";

// What nucleo-matcher 0.3.1 scores each pair in teacss-rs: Atom::new with smart case and smart normalization.
const nucleoScores: Array<[needle: string, haystack: string, score: number | undefined]> = [
  ["b", "bg-color:red", 36],
  ["b", "x:b", 34],
  ["b", "x:a-b", 32],
  ["b", "x:ab", 16],
  ["1", "p:12", 34],
  ["x", "aX", 26],
  ["p:1", "p-b:1", 73],
  ["p:1", "p:12", 88],
  ["bgc", "bg-color:red", 83],
  ["tcr", "text-color:red", 72],
  ["ab", "axxb-ab", 56],
  ["BG", "bg-color", undefined],
  ["BG", "BG-color", 62],
  ["a".repeat(30), `x:${"a".repeat(4_000)}`, 759],
  ["cafe", "café-au-lait", 114],
  ["zz", "bg-color", undefined],
];

const nucleoUnicodeScores: Array<[needle: string, haystack: string, score: number | undefined]> = [
  ["cafe\u0301", "café", 114],
  ["cafe\u0301", "x:cafe\u0301", undefined],
  ["ea", "e\u0301a", 56],
  ["\u0301", "x:e\u0301e\u0301", undefined],
  ["σ", "λέξις", 16],
  ["\u03bc", "x:\u00b5blue", 34],
  ["\uab70", "x:\u13a0\uab70", 16],
  ["i", "aİ", 16],
  ["é\u03bc", "x:é\u00b5", 31],
  ["a", "xⁱ", 16],
  ["🔬", "x:👩\u200d🔬lab", undefined],
  ["🇵", "x:🇯🇵flag", undefined],
  ["❤r", "x:❤\ufe0fred", 56],
  ["कष", "x:क\u094dषमा", undefined],
  ["कम", "x:क\u094dषमा", 59],
  ["ীল", "x:নীল", undefined],
];

test("scores a fuzzy match as teacss-rs's matcher does", () => {
  for (const [needle, haystack, score] of nucleoScores) {
    expect([needle, haystack, scoreFuzzyMatch(createFuzzyRanking(needle, 1).needle, haystack)]).toEqual([needle, haystack, score]);
  }
});

test("scores non-ASCII text as teacss-rs's matcher does", () => {
  for (const [needle, haystack, score] of nucleoUnicodeScores) {
    expect([needle, haystack, scoreFuzzyMatch(createFuzzyRanking(needle, 1).needle, haystack)]).toEqual([needle, haystack, score]);
  }
});

test("keeps a theme expansion that matches only through case folding", async () => {
  const { createAutocomplete } = await import("@teacss/autocomplete");
  const { createGenerator } = await import("@teacss/core");
  const generator = await createGenerator({
    rules: [[/^x:(.+)$/, ([, color]) => ({ color })]],
    autocomplete: { templates: ["x:$colors"] },
    theme: { colors: { "é\u00b5": "#000", ab: "#111" } },
  });
  expect(await createAutocomplete(generator as TeacssGenerator, { matchType: "fuzzy" }).suggest("é\u03bc")).toEqual(["x:é\u00b5"]);
});

test("a function template that offers no array leaves fuzzy matching to the others", async () => {
  const { createAutocomplete } = await import("@teacss/autocomplete");
  const { createGenerator } = await import("@teacss/core");
  const offers = (input: string) => (input.startsWith("x") ? ["x-1", "x-2"] : (false as unknown as string[]));
  const generator = await createGenerator({
    rules: [
      [/^x-(\d)$/, ([, n]) => ({ width: `${n}px` })],
      ["y:1", { height: "1px" }],
    ],
    autocomplete: { templates: [offers] },
  });
  const autocomplete = createAutocomplete(generator, { matchType: "fuzzy" });
  expect(await autocomplete.suggest("y")).toEqual(["y:1"]);
});
