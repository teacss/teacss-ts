import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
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

const meta = {
  title: "standard/layout",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("layout", "columns", ColumnsDemo) };
export const ColumnCount: Story = { name: "column-count", render: propRender("layout", "column-count") };
export const ColumnWidth: Story = { name: "column-width", render: propRender("layout", "column-width") };
export const ColumnFill: Story = { name: "column-fill", render: propRender("layout", "column-fill") };
export const ColumnSpan: Story = { name: "column-span", render: propRender("layout", "column-span", ColumnSpanDemo) };
export const BreakBefore: Story = { name: "break-before", render: propRender("layout", "break-before", BreakBeforeDemo) };
export const BreakAfter: Story = { name: "break-after", render: propRender("layout", "break-after", BreakAfterDemo) };
export const BreakInside: Story = { name: "break-inside", render: propRender("layout", "break-inside", BreakInsideDemo) };
export const Page: Story = { name: "page", render: propRender("layout", "page", PageDemo) };
export const MarginTrim: Story = { name: "margin-trim", render: propRender("layout", "margin-trim") };
export const Orphans: Story = { name: "orphans", render: propRender("layout", "orphans") };
export const Widows: Story = { name: "widows", render: propRender("layout", "widows") };
export const All: Story = { name: "all", render: propRender("layout", "all") };
export const Overflow: Story = { name: "overflow", render: propRender("layout", "overflow", OverflowDemo) };
export const OverflowAnchor: Story = { name: "overflow-anchor", render: propRender("layout", "overflow-anchor", OverflowAnchorDemo) };
export const OverflowClipMargin: Story = { name: "overflow-clip-margin", render: propRender("layout", "overflow-clip-margin", OverflowClipMarginDemo) };
export const BlockEllipsis: Story = { name: "block-ellipsis", render: propRender("layout", "block-ellipsis") };
export const Continue: Story = { name: "continue", render: propRender("layout", "continue") };
export const MaxLines: Story = { name: "max-lines", render: propRender("layout", "max-lines") };
export const ObjectFit: Story = { name: "object-fit", render: propRender("layout", "object-fit", ObjectFitDemo) };
export const ObjectPosition: Story = { name: "object-position", render: propRender("layout", "object-position", ObjectPositionDemo) };
export const AspectRatio: Story = { name: "aspect-ratio", render: propRender("layout", "aspect-ratio", AspectRatioDemo) };
export const ShapeOutside: Story = { name: "shape-outside", render: propRender("layout", "shape-outside", ShapeOutsideDemo) };
export const ShapeInside: Story = { name: "shape-inside", render: propRender("layout", "shape-inside", ShapeInsideDemo) };
export const ShapeMargin: Story = { name: "shape-margin", render: propRender("layout", "shape-margin", ShapeMarginDemo) };
export const ShapeImageThreshold: Story = { name: "shape-image-threshold", render: propRender("layout", "shape-image-threshold", ShapeImageThresholdDemo) };
export const BorderBoundary: Story = { name: "border-boundary", render: propRender("layout", "border-boundary", BorderBoundaryDemo) };
export const WrapFlow: Story = { name: "wrap-flow", render: propRender("layout", "wrap-flow", WrapFlowDemo) };
export const WrapThrough: Story = { name: "wrap-through", render: propRender("layout", "wrap-through", WrapThroughDemo) };
