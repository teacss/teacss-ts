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

test("width preview renders every w:1x through w:9x spacing value", () => {
  const html = renderToStaticMarkup(<WidthDemo />);

  for (const value of ["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]) {
    expect(html).toContain(`class="w:${value}"`);
  }

  expect(html).toContain(`class="w:1/2"`);
  expect(html).toContain(`class="w:full"`);
  expect(html.indexOf(">w:</code>")).toBeLessThan(html.indexOf('data-reference-group="width"'));
  expect(html).toContain('data-reference-group="width"');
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
    [MinInlineSizeDemo, "min-inline-size:1c", ["min-inline-size:"]],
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
