import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

const alignmentsTable = tables.alignments as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => alignmentsTable[property]?.map((row) => row.class) ?? [];

const alignmentDemos: [string, ComponentType][] = [
  ["justify-content", JustifyContentDemo],
  ["justify-items", JustifyItemsDemo],
  ["justify-self", JustifySelfDemo],
  ["align-content", AlignContentDemo],
  ["align-items", AlignItemsDemo],
  ["align-self", AlignSelfDemo],
  ["place-content", PlaceContentDemo],
  ["place-items", PlaceItemsDemo],
  ["place-self", PlaceSelfDemo],
];

function expectTokens(html: string, tokens: readonly string[]) {
  for (const token of tokens) expect(html).toContain(token);
}

test.each(alignmentDemos)("%s demo teaches every generated alignment token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("justify-content demo covers distribution, safe alignment, normal, and stretch values", () => {
  const html = renderToStaticMarkup(<JustifyContentDemo />);

  expectTokens(html, ["justify-content:normal", "justify-content:start", "justify-content:center", "justify-content:center-safe", "justify-content:end", "justify-content:end-safe", "justify-content:between", "justify-content:around", "justify-content:evenly", "justify-content:stretch"]);
  expect(html).toContain("safe keeps the item visible");
});

test("align-content demo covers wrapped-row distribution plus baseline and stretch", () => {
  const html = renderToStaticMarkup(<AlignContentDemo />);

  expectTokens(html, ["align-content:normal", "align-content:start", "align-content:center", "align-content:end", "align-content:between", "align-content:around", "align-content:evenly", "align-content:baseline", "align-content:stretch"]);
  expect(html).toContain("only matters after content wraps");
});

test("align-items and align-self demos cover safe, baseline-last, auto, and stretch values", () => {
  const itemsHtml = renderToStaticMarkup(<AlignItemsDemo />);
  const selfHtml = renderToStaticMarkup(<AlignSelfDemo />);

  expectTokens(itemsHtml, ["align-items:start", "align-items:center", "align-items:center-safe", "align-items:end", "align-items:end-safe", "align-items:stretch", "align-items:baseline", "align-items:baseline-last"]);
  expectTokens(selfHtml, ["align-self:auto", "align-self:start", "align-self:center", "align-self:center-safe", "align-self:end", "align-self:end-safe", "align-self:baseline", "align-self:baseline-last", "align-self:stretch"]);
  expect(selfHtml).toContain("auto inherits the container");
});

test("justify-items and justify-self demos cover grid item alignment values", () => {
  const itemsHtml = renderToStaticMarkup(<JustifyItemsDemo />);
  const selfHtml = renderToStaticMarkup(<JustifySelfDemo />);

  expectTokens(itemsHtml, ["justify-items:normal", "justify-items:start", "justify-items:center", "justify-items:center-safe", "justify-items:end", "justify-items:end-safe", "justify-items:stretch"]);
  expectTokens(selfHtml, ["justify-self:auto", "justify-self:start", "justify-self:center", "justify-self:center-safe", "justify-self:end", "justify-self:end-safe", "justify-self:stretch"]);
  expect(selfHtml).toContain("single grid item");
});

test("place shorthand demos cover combined axis values", () => {
  const contentHtml = renderToStaticMarkup(<PlaceContentDemo />);
  const itemsHtml = renderToStaticMarkup(<PlaceItemsDemo />);
  const selfHtml = renderToStaticMarkup(<PlaceSelfDemo />);

  expectTokens(contentHtml, ["place-content:start", "place-content:center", "place-content:center-safe", "place-content:end", "place-content:end-safe", "place-content:between", "place-content:around", "place-content:evenly", "place-content:stretch"]);
  expectTokens(itemsHtml, ["place-items:start", "place-items:center", "place-items:center-safe", "place-items:end", "place-items:end-safe", "place-items:baseline", "place-items:stretch"]);
  expectTokens(selfHtml, ["place-self:auto", "place-self:start", "place-self:center", "place-self:center-safe", "place-self:end", "place-self:end-safe", "place-self:stretch"]);
});
