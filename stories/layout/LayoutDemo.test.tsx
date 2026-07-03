import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  AspectRatioDemo,
  BorderBoundaryDemo,
  BreakAfterDemo,
  BreakBeforeDemo,
  BreakInsideDemo,
  ColumnSpanDemo,
  ColumnsDemo,
  ObjectFitDemo,
  ObjectPositionDemo,
  OverflowAnchorDemo,
  OverflowClipMarginDemo,
  OverflowDemo,
  PageDemo,
  ShapeImageThresholdDemo,
  ShapeInsideDemo,
  ShapeMarginDemo,
  ShapeOutsideDemo,
  WrapFlowDemo,
  WrapThroughDemo,
} from "./LayoutDemo";

const layoutTable = { ...tables.bases, ...tables.fragmentation, ...tables.publishing, ...tables.overflows, ...tables.framing, ...tables.shapes, ...tables.exclusions } as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => layoutTable[property]?.map((row) => row.class) ?? [];

const layoutDemos: [string, ComponentType][] = [
  ["columns", ColumnsDemo],
  ["column-span", ColumnSpanDemo],
  ["break-before", BreakBeforeDemo],
  ["break-after", BreakAfterDemo],
  ["break-inside", BreakInsideDemo],
  ["page", PageDemo],
  ["overflow", OverflowDemo],
  ["overflow-anchor", OverflowAnchorDemo],
  ["overflow-clip-margin", OverflowClipMarginDemo],
  ["object-fit", ObjectFitDemo],
  ["object-position", ObjectPositionDemo],
  ["aspect-ratio", AspectRatioDemo],
  ["shape-outside", ShapeOutsideDemo],
  ["shape-inside", ShapeInsideDemo],
  ["shape-margin", ShapeMarginDemo],
  ["shape-image-threshold", ShapeImageThresholdDemo],
  ["border-boundary", BorderBoundaryDemo],
  ["wrap-flow", WrapFlowDemo],
  ["wrap-through", WrapThroughDemo],
];

test.each(layoutDemos)("%s demo teaches every generated layout token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("layout demos explain where visual effects require a specific layout context", () => {
  const html = renderToStaticMarkup(
    <>
      <BreakBeforeDemo />
      <BreakAfterDemo />
      <BreakInsideDemo />
      <PageDemo />
      <ShapeOutsideDemo />
      <ShapeInsideDemo />
      <ShapeImageThresholdDemo />
      <BorderBoundaryDemo />
      <WrapFlowDemo />
      <WrapThroughDemo />
    </>,
  );

  expect(html).toContain("fragmentation");
  expect(html).toContain("named page");
  expect(html).toContain("floated");
  expect(html).toContain("round display");
  expect(html).toContain("alpha cutoff");
  expect(html).toContain("physical round screen");
  expect(html).toContain("exclusion area");
  expect(html).toContain("wrapping context");
});

test("draft shape and exclusion demos are marked as browser-gated references", () => {
  const html = renderToStaticMarkup(
    <>
      <ShapeInsideDemo />
      <BorderBoundaryDemo />
      <WrapFlowDemo />
      <WrapThroughDemo />
      <ShapeImageThresholdDemo />
    </>,
  );

  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("CSS.supports");
  expect(html).toContain("shape-inside");
  expect(html).toContain("border-boundary");
  expect(html).toContain("wrap-flow");
  expect(html).toContain("wrap-through");
  expect(html).toContain("Image-shape context reference");
  expect(html).toContain("image-based shape-outside");
});
