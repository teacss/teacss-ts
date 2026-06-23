import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AnchorNameDemo,
  AspectRatioDemo,
  BoxDecorationBreakDemo,
  BoxSizingDemo,
  BreakAfterDemo,
  BreakBeforeDemo,
  BreakInsideDemo,
  ClearDemo,
  ColumnSpanDemo,
  ColumnsDemo,
  ContainerNameDemo,
  ContainerTypeDemo,
  DirectionDemo,
  DisplayDemo,
  FloatDemo,
  InsetDemo,
  IsolationDemo,
  ObjectFitDemo,
  ObjectPositionDemo,
  OverflowAnchorDemo,
  OverflowClipMarginDemo,
  OverflowDemo,
  PositionAnchorDemo,
  PositionAreaDemo,
  PositionDemo,
  VisibilityDemo,
  ZIndexDemo,
} from "./LayoutsDemo";

const meta = {
  title: "rules/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("layouts", "columns", ColumnsDemo) };
export const ColumnSpan: Story = { name: "column-span", render: propRender("layouts", "column-span", ColumnSpanDemo) };
export const Direction: Story = { name: "direction", render: propRender("layouts", "direction", DirectionDemo) };
export const BreakBefore: Story = { name: "break-before", render: propRender("layouts", "break-before", BreakBeforeDemo) };
export const BreakAfter: Story = { name: "break-after", render: propRender("layouts", "break-after", BreakAfterDemo) };
export const BreakInside: Story = { name: "break-inside", render: propRender("layouts", "break-inside", BreakInsideDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("layouts", "box-decoration-break", BoxDecorationBreakDemo) };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("layouts", "box-sizing", BoxSizingDemo) };
export const Display: Story = { name: "display", render: propRender("layouts", "display", DisplayDemo) };
export const Float: Story = { name: "float", render: propRender("layouts", "float", FloatDemo) };
export const Clear: Story = { name: "clear", render: propRender("layouts", "clear", ClearDemo) };
export const Isolation: Story = { name: "isolation", render: propRender("layouts", "isolation", IsolationDemo) };
export const ObjectFit: Story = { name: "object-fit", render: propRender("layouts", "object-fit", ObjectFitDemo) };
export const ObjectPosition: Story = { name: "object-position", render: propRender("layouts", "object-position", ObjectPositionDemo) };
export const Overflow: Story = { name: "overflow", render: propRender("layouts", "overflow", OverflowDemo) };
export const Position: Story = { name: "position", render: propRender("layouts", "position", PositionDemo) };
export const Visibility: Story = { name: "visibility", render: propRender("layouts", "visibility", VisibilityDemo) };
export const ZIndex: Story = { name: "z-index", render: propRender("layouts", "z-index", ZIndexDemo) };
export const Inset: Story = { name: "inset", render: propRender("layouts", "inset", InsetDemo) };
export const AspectRatio: Story = { name: "aspect-ratio", render: propRender("layouts", "aspect-ratio", AspectRatioDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("layouts", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("layouts", "container-name", ContainerNameDemo) };
export const AnchorName: Story = { name: "anchor-name", render: propRender("layouts", "anchor-name", AnchorNameDemo) };
export const PositionAnchor: Story = { name: "position-anchor", render: propRender("layouts", "position-anchor", PositionAnchorDemo) };
export const PositionArea: Story = { name: "position-area", render: propRender("layouts", "position-area", PositionAreaDemo) };
export const OverflowAnchor: Story = { name: "overflow-anchor", render: propRender("layouts", "overflow-anchor", OverflowAnchorDemo) };
export const OverflowClipMargin: Story = { name: "overflow-clip-margin", render: propRender("layouts", "overflow-clip-margin", OverflowClipMarginDemo) };
