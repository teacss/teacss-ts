import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, MaxBlockSizeDemo, MaxHeightDemo, MaxInlineSizeDemo, MaxSquareDemo, MaxWidthDemo, MinBlockSizeDemo, MinHeightDemo, MinInlineSizeDemo, MinSquareDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

const sizingTable = tables.sizing as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => sizingTable[property]?.map((row) => row.class) ?? [];
const sizingDemos: [string, ComponentType][] = [
  ["width", WidthDemo],
  ["min-width", MinWidthDemo],
  ["max-width", MaxWidthDemo],
  ["height", HeightDemo],
  ["min-height", MinHeightDemo],
  ["max-height", MaxHeightDemo],
  ["square", SquareDemo],
  ["min-square", MinSquareDemo],
  ["max-square", MaxSquareDemo],
  ["inline-size", InlineSizeDemo],
  ["block-size", BlockSizeDemo],
  ["min-inline-size", MinInlineSizeDemo],
  ["max-inline-size", MaxInlineSizeDemo],
  ["min-block-size", MinBlockSizeDemo],
  ["max-block-size", MaxBlockSizeDemo],
];

test.each(sizingDemos)("%s demo teaches every generated sizing token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test.each(sizingDemos)("%s demo pairs sizing tokens with beginner descriptions", (_property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  expect(html).toContain(`aria-label="Description"`);
});

test("width preview renders every w:1x through w:9x spacing value", () => {
  const html = renderToStaticMarkup(<WidthDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="w:${value}"`);
    expect(html).toContain(`width:var(--spacing-${value})`);
  }

  expect(html).toContain(`class="w:1/2"`);
  expect(html).toContain("width:50%");
  expect(html).toContain(`class="w:full"`);
  expect(html).toContain("width:100%");
  expect(html.indexOf(">w:</code>")).toBeLessThan(html.indexOf("All tokens"));
  expect(html).toContain('data-reference-group="width"');
});

test("square preview renders every square:1x through square:9x spacing value", () => {
  const html = renderToStaticMarkup(<SquareDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="square:${value}"`);
    expect(html).toContain(`width:var(--spacing-${value})`);
    expect(html).toContain(`height:var(--spacing-${value})`);
  }
});
