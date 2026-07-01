import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, QuotesDemo } from "./CountersDemo";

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
  ["counter-increment", CounterIncrementDemo],
  ["counter-reset", CounterResetDemo],
  ["counter-set", CounterSetDemo],
  ["content", ContentDemo],
  ["quotes", QuotesDemo],
];

test.each(counterDemos)("%s demo teaches every generated counter token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const tokens = generatedTokens(property);
  const missingClassTokens = tokens.filter((token) => !assetBackedTokens.has(token) && !hasClassToken(html, token));
  const missingAssetNotes = tokens.filter((token) => assetBackedTokens.has(token) && !html.includes(token));

  expect({ missingAssetNotes, missingClassTokens }).toEqual({ missingAssetNotes: [], missingClassTokens: [] });
});
