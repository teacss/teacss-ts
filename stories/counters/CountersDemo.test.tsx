import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo } from "./CountersDemo";

const countersTable = tables.counters as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => countersTable[property]?.map((row) => row.class) ?? [];
const assetBackedTokens = new Set(["list-style-image:[url(checkmark.png)]"]);

function hasClassToken(html: string, token: string) {
  return Array.from(html.matchAll(/class="([^"]*)"/g)).some((match) => match[1]?.split(/\s+/).includes(token));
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

  for (const token of generatedTokens(property)) expect(html).toContain(`data-token="${token}"`);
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
