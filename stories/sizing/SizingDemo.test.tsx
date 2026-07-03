import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MaxBlockSizeDemo, MaxHeightDemo, MaxInlineSizeDemo, MaxSquareDemo, MaxWidthDemo, MinBlockSizeDemo, MinHeightDemo, MinInlineSizeDemo, MinIntrinsicSizingDemo, MinSquareDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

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
  ["min-intrinsic-sizing", MinIntrinsicSizingDemo],
  ["interpolate-size", InterpolateSizeDemo],
];
const dimensionalReferenceFamilies = ["theme-size-scale", "numeric-length-forms", "keyword-values", "viewport-units", "variables-and-arbitrary-values"] as const;
const groupedSizingDemos: [string, ComponentType, readonly string[]][] = [
  ...sizingDemos.slice(0, 15).map(([property, Demo]) => [property, Demo, dimensionalReferenceFamilies] as [string, ComponentType, readonly string[]]),
  ["min-intrinsic-sizing", MinIntrinsicSizingDemo, ["keyword-values", "global-keywords", "arbitrary-values"]],
  ["interpolate-size", InterpolateSizeDemo, ["keyword-values", "global-keywords"]],
];

function styleForClass(html: string, className: string) {
  const pattern = new RegExp(`class="${className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" style="([^"]*)"`);
  return pattern.exec(html)?.[1] ?? "";
}

test.each(sizingDemos)("%s demo teaches every generated sizing token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test.each(sizingDemos)("%s demo pairs sizing tokens with beginner descriptions", (_property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  expect(html).toContain(`aria-label="Description"`);
});

test.each(groupedSizingDemos)("%s demo uses padding-style example rows and grouped token reference", (property, Demo, families) => {
  const html = renderToStaticMarkup(<Demo />);

  expect(html.match(/data-sizing-example-row=""/g)?.length).toBe(1);
  expect(html).toContain('data-sizing-example-list=""');
  expect(html).toContain("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)");
  expect(html).toContain(">Core examples</span>");
  expect(html).toContain(">Token reference</span>");
  expect(html).toContain("Complete list of");
  for (const family of families) expect(html).toContain(`data-family="${family}"`);
  expect(html).not.toContain("data-token-columns=");
  expect(html).not.toContain(`data-reference-group="${property}"`);
});

test("width preview renders every w:1x through w:9x spacing value", () => {
  const html = renderToStaticMarkup(<WidthDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="w:${value}"`);
  }

  expect(html).toContain(`class="w:1/2"`);
  expect(html).toContain(`class="w:full"`);
  expect(html).not.toContain(">w:</code>");
  expect(html.indexOf('data-family="theme-size-scale"')).toBeLessThan(html.indexOf('data-token="w:1c"'));
});

test("square preview renders every square:1x through square:9x spacing value", () => {
  const html = renderToStaticMarkup(<SquareDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="square:${value}"`);
  }
});

test("sizing preview targets do not inline the sizing property they demonstrate", () => {
  const cases: [ComponentType, string, string[]][] = [
    [WidthDemo, "w:1x", ["width:"]],
    [MinWidthDemo, "min-w:6x", ["min-width:"]],
    [MaxWidthDemo, "max-w:10", ["max-width:"]],
    [HeightDemo, "h:4x", ["height:"]],
    [MinHeightDemo, "min-h:6x", ["min-height:"]],
    [MaxHeightDemo, "max-h:4x overflow:hidden", ["max-height:"]],
    [InlineSizeDemo, "inline-size:1c", ["inline-size:"]],
    [BlockSizeDemo, "block-size:4x", ["block-size:"]],
    [MinInlineSizeDemo, "min-inline-size:6x", ["min-inline-size:"]],
    [MaxInlineSizeDemo, "max-inline-size:1c", ["max-inline-size:"]],
    [MinBlockSizeDemo, "min-block-size:6x", ["min-block-size:"]],
    [MaxBlockSizeDemo, "max-block-size:4x overflow:hidden", ["max-block-size:"]],
    [SquareDemo, "square:1x", ["width:", "height:"]],
    [MinSquareDemo, "min-square:6x", ["min-width:", "min-height:"]],
    [MaxSquareDemo, "max-square:6x", ["max-width:", "max-height:"]],
  ];

  for (const [Demo, className, forbiddenProperties] of cases) {
    const style = styleForClass(renderToStaticMarkup(<Demo />), className);
    expect(style).not.toEqual("");
    for (const property of forbiddenProperties) expect(style).not.toContain(property);
  }
});
