import { expect, it } from "bun:test";
import { defaultSettings } from "@teacss/language-service";
import { initializeSettings, MAX_AUTOCOMPLETE_ITEMS, normalizeInitializationOptions, normalizeSettings } from "./settings";

it("narrows arbitrary LSP initialization options to supported values", () => {
  expect(normalizeInitializationOptions(42)).toEqual({});
  expect(
    normalizeInitializationOptions({
      root: ["/workspace", false],
      semanticTokens: "overlay",
      workspaceFileDir: "/workspace",
      workspaceFolderPaths: ["/one", false, "/two", 42],
    }),
  ).toEqual({
    root: ["/workspace", false],
    semanticTokens: "overlay",
    workspaceFileDir: "/workspace",
    workspaceFolderPaths: ["/one", "/two"],
  });
  expect(normalizeInitializationOptions({ semanticTokens: "invalid", workspaceFileDir: 42, workspaceFolderPaths: "not-an-array" })).toEqual({});
});

it("initializes a settings payload onto the language-service defaults", () => {
  const settings = initializeSettings({
    root: ["/workspace/one", false, "/workspace/two", 42],
    colorPreview: true,
    remToPxPreview: false,
    remToPxRatio: 18,
    syntaxHighlight: false,
    strictAnnotationMatch: true,
    unmatchedDiagnostics: false,
    autocomplete: {
      matchType: "fuzzy",
      strict: true,
      maxItems: 250,
    },
  });

  expect(settings).toEqual({
    root: ["/workspace/one", "/workspace/two"],
    colorPreview: true,
    remToPxPreview: false,
    remToPxRatio: 18,
    syntaxHighlight: false,
    strictAnnotationMatch: true,
    unmatchedDiagnostics: false,
    autocompleteMatchType: "fuzzy",
    autocompleteStrict: true,
    autocompleteMaxItems: 250,
  });
});

it("merges incremental settings onto the current values, including nested autocomplete", () => {
  const current = initializeSettings({
    root: ["/workspace"],
    colorPreview: true,
    remToPxRatio: 18,
    syntaxHighlight: false,
    autocomplete: {
      matchType: "fuzzy",
      strict: true,
      maxItems: 250,
    },
  });

  const settings = normalizeSettings(current, {
    autocomplete: {
      maxItems: 50,
    },
  });

  expect(settings).toEqual({
    ...current,
    autocompleteMaxItems: 50,
  });
});

it("falls back safely for invalid booleans, enums, roots, and rem ratios", () => {
  const settings = initializeSettings({
    root: 42,
    colorPreview: "yes",
    remToPxPreview: 1,
    remToPxRatio: Number.POSITIVE_INFINITY,
    syntaxHighlight: null,
    strictAnnotationMatch: "false",
    unmatchedDiagnostics: "false",
    autocomplete: {
      matchType: "contains",
      strict: "yes",
      maxItems: Number.NaN,
    },
  });

  expect(settings).toEqual(defaultSettings);
});

it("normalizes completion limits to a finite non-negative bounded integer", () => {
  expect(initializeSettings({ autocomplete: { maxItems: -1 } }).autocompleteMaxItems).toEqual(0);
  expect(initializeSettings({ autocomplete: { maxItems: 12.9 } }).autocompleteMaxItems).toEqual(12);
  expect(initializeSettings({ autocomplete: { maxItems: MAX_AUTOCOMPLETE_ITEMS + 1 } }).autocompleteMaxItems).toEqual(MAX_AUTOCOMPLETE_ITEMS);
});

it("accepts only finite positive rem preview ratios", () => {
  const current = initializeSettings({ remToPxRatio: 18 });

  expect(normalizeSettings(current, { remToPxRatio: 0 }).remToPxRatio).toEqual(18);
  expect(normalizeSettings(current, { remToPxRatio: -1 }).remToPxRatio).toEqual(18);
  expect(normalizeSettings(current, { remToPxRatio: Number.NaN }).remToPxRatio).toEqual(18);
  expect(normalizeSettings(current, { remToPxRatio: 20 }).remToPxRatio).toEqual(20);
});

it("clears root with null and filters non-string array members", () => {
  const current = initializeSettings({ root: ["/workspace"] });

  expect(normalizeSettings(current, { root: null }).root).toEqual(undefined);
  expect(normalizeSettings(current, { root: ["/one", false, "/two", 42] }).root).toEqual(["/one", "/two"]);
});
