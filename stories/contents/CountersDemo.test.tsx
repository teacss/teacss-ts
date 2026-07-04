import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BookmarkLabelDemo, BookmarkLevelDemo, BookmarkStateDemo, ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, FootnoteDisplayDemo, FootnotePolicyDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, RunningDemo, StringSetDemo } from "./CountersDemo";

const countersTable = { ...tables.contents, ...tables.publishing } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => countersTable[property]?.map((row) => row.class) ?? [];
const assetBackedTokens = new Set(["list-style-image:[url(checkmark.png)]"]);
const dataTokenMarkup = (token: string) => `data-token="${token.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`;
const decodeHtmlAttr = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function hasClassToken(html: string, token: string) {
  return Array.from(html.matchAll(/class="([^"]*)"/g)).some((match) =>
    decodeHtmlAttr(match[1] ?? "")
      .split(/\s+/)
      .includes(token),
  );
}

const counterDemos: [string, ComponentType][] = [
  ["list-style-position", ListStylePositionDemo],
  ["list-style-type", ListStyleTypeDemo],
  ["list-style-image", ListImageDemo],
  ["marker-side", MarkerSideDemo],
  ["counter-increment", CounterIncrementDemo],
  ["counter-reset", CounterResetDemo],
  ["counter-set", CounterSetDemo],
  ["content", ContentDemo],
  ["quotes", QuotesDemo],
  ["string-set", StringSetDemo],
  ["bookmark-level", BookmarkLevelDemo],
  ["bookmark-label", BookmarkLabelDemo],
  ["bookmark-state", BookmarkStateDemo],
  ["running", RunningDemo],
  ["footnote-display", FootnoteDisplayDemo],
  ["footnote-policy", FootnotePolicyDemo],
];

const guidedDemos = counterDemos;

test.each(counterDemos)("%s demo teaches every generated counter token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const tokens = generatedTokens(property);
  const missingClassTokens = tokens.filter((token) => !assetBackedTokens.has(token) && !hasClassToken(html, token));
  const missingAssetNotes = tokens.filter((token) => assetBackedTokens.has(token) && !html.includes(token));

  expect({ missingAssetNotes, missingClassTokens }).toEqual({ missingAssetNotes: [], missingClassTokens: [] });
});

test.each(guidedDemos)("%s demo pairs every generated token with beginner descriptions", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(dataTokenMarkup(token));
  expect(html).toContain('aria-label="Description"');
});

test("content demo explains generated quote tokens in beginner terms", () => {
  const html = renderToStaticMarkup(<ContentDemo />);

  expect(html).toContain("Leaves generated content at its normal browser behavior.");
  expect(html).toContain("Draws the current opening quote glyph and increases quote nesting.");
  expect(html).toContain("Changes quote nesting without drawing an opening glyph.");
});

test("quotes demo explains locale, suppression, and custom variable values", () => {
  const html = renderToStaticMarkup(<QuotesDemo />);

  expect(html).toContain("Suppresses quote glyphs produced by q elements and quote content values.");
  expect(html).toContain("locale-appropriate quote glyphs.");
  expect(html).toContain("Reads quote pairs from a CSS variable so a theme can provide custom glyphs.");
});

test("marker-side demo compares item and parent direction sources", () => {
  const html = renderToStaticMarkup(<MarkerSideDemo />);

  expect(html).toContain("list-marker-side:match-self");
  expect(html).toContain("list-marker-side:match-parent");
  expect(html).toContain("own text direction");
  expect(html).toContain("parent list direction");
});

test("paged generated content demos explain named strings, PDF bookmarks, and footnotes", () => {
  const html = [StringSetDemo, BookmarkLevelDemo, FootnotePolicyDemo].map((Demo) => renderToStaticMarkup(<Demo />)).join("");

  expect(html).toContain("Named strings are for paged output");
  expect(html).toContain("PDF bookmark");
  expect(html).toContain("Footnote policy is a keep rule");
});

test("browser-gated generated content demos identify formatter-only CSS", () => {
  const html = [MarkerSideDemo, StringSetDemo, BookmarkLevelDemo, BookmarkLabelDemo, BookmarkStateDemo, RunningDemo, FootnoteDisplayDemo, FootnotePolicyDemo].map((Demo) => renderToStaticMarkup(<Demo />)).join("");

  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
  expect(html).toContain("marker-side");
  expect(html).toContain("string-set");
  expect(html).toContain("bookmark-level");
  expect(html).toContain("bookmark-label");
  expect(html).toContain("bookmark-state");
  expect(html).toContain("running(chapter)");
  expect(html).toContain("footnote-display");
  expect(html).toContain("footnote-policy");
  expect(html).toContain('data-example-mode="paged-output-diagram"');
});

test("list-style-image URL token is marked as an asset placeholder instead of a live marker", () => {
  const html = renderToStaticMarkup(<ListImageDemo />);

  expect(html).toContain("list-style-image:[url(checkmark.png)]");
  expect(html).toContain('data-example-mode="asset-placeholder"');
  expect(html).toContain("Asset placeholder reference");
});

test("content:none direct sample is marked as a pseudo-element reference", () => {
  const html = renderToStaticMarkup(<ContentDemo />);

  expect(html).toContain('data-example-mode="pseudo-element-reference"');
  expect(html).toContain("direct element computed values can fall back");
});
