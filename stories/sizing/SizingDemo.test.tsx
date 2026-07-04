import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { HeightDemo, InterpolateSizeDemo, MaxHeightDemo, MaxWidthDemo, MaxXSizeDemo, MaxYSizeDemo, MinHeightDemo, MinIntrinsicSizingDemo, MinWidthDemo, MinXSizeDemo, MinYSizeDemo, WidthDemo, XSizeDemo, YSizeDemo } from "./SizingDemo";

const sizingTable = tables.sizing as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => sizingTable[property]?.map((row) => row.class) ?? [];
const sizingDemos: [string, ComponentType][] = [
  ["width", WidthDemo],
  ["min-width", MinWidthDemo],
  ["max-width", MaxWidthDemo],
  ["height", HeightDemo],
  ["min-height", MinHeightDemo],
  ["max-height", MaxHeightDemo],
  ["x-size", XSizeDemo],
  ["y-size", YSizeDemo],
  ["min-x-size", MinXSizeDemo],
  ["max-x-size", MaxXSizeDemo],
  ["min-y-size", MinYSizeDemo],
  ["max-y-size", MaxYSizeDemo],
  ["min-intrinsic-sizing", MinIntrinsicSizingDemo],
  ["interpolate-size", InterpolateSizeDemo],
];
const dimensionalReferenceFamilies = ["theme-size-scale", "numeric-length-forms", "keyword-values", "viewport-units", "variables-and-arbitrary-values"] as const;
const groupedSizingDemos: [string, ComponentType, readonly string[]][] = [
  ...sizingDemos.slice(0, 12).map(([property, Demo]) => [property, Demo, dimensionalReferenceFamilies] as [string, ComponentType, readonly string[]]),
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

test("logical size previews render x/y aliases and token references", () => {
  const html = [renderToStaticMarkup(<XSizeDemo />), renderToStaticMarkup(<YSizeDemo />), renderToStaticMarkup(<MinXSizeDemo />), renderToStaticMarkup(<MaxXSizeDemo />), renderToStaticMarkup(<MinYSizeDemo />), renderToStaticMarkup(<MaxYSizeDemo />)].join("");

  for (const token of ["x-size:1c", "y-size:4x", "min-x-size:6x", "max-x-size:1c", "min-y-size:6x", "max-y-size:4x"]) {
    expect(html).toContain(`class="${token}`);
    expect(html).toContain(`data-token="${token}"`);
  }

  for (const oldPrefix of ["inline-size", "block-size", "min-inline-size", "max-inline-size", "min-block-size", "max-block-size", "square", "min-square", "max-square"]) {
    expect(html).not.toContain(`data-token="${oldPrefix}:`);
    expect(html).not.toContain(`class="${oldPrefix}:`);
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
    [XSizeDemo, "x-size:1c", ["inline-size:"]],
    [YSizeDemo, "y-size:4x", ["block-size:"]],
    [MinXSizeDemo, "min-x-size:6x", ["min-inline-size:"]],
    [MaxXSizeDemo, "max-x-size:1c", ["max-inline-size:"]],
    [MinYSizeDemo, "min-y-size:6x", ["min-block-size:"]],
    [MaxYSizeDemo, "max-y-size:4x overflow:hidden", ["max-block-size:"]],
  ];

  for (const [Demo, className, forbiddenProperties] of cases) {
    const style = styleForClass(renderToStaticMarkup(<Demo />), className);
    expect(style).not.toEqual("");
    for (const property of forbiddenProperties) expect(style).not.toContain(property);
  }
});
