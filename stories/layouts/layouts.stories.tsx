import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AspectRatioDemo,
  ColumnsDemo,
  DisplayDemo,
  FloatDemo,
  IsolationDemo,
  ObjectFitDemo,
  OverflowDemo,
  PositionDemo,
  VisibilityDemo,
} from "./LayoutsDemo";

const meta = {
  title: "rules/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Columns: Story = { name: "columns", render: propRender("layouts", "columns", ColumnsDemo) };
export const ColumnSpan: Story = { name: "column-span", render: propRender("layouts", "column-span") };
export const Direction: Story = { name: "direction", render: propRender("layouts", "direction") };
export const BreakBefore: Story = { name: "break-before", render: propRender("layouts", "break-before") };
export const BreakAfter: Story = { name: "break-after", render: propRender("layouts", "break-after") };
export const BreakInside: Story = { name: "break-inside", render: propRender("layouts", "break-inside") };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("layouts", "box-decoration-break") };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("layouts", "box-sizing") };
export const Display: Story = { name: "display", render: propRender("layouts", "display", DisplayDemo) };
export const Float: Story = { name: "float", render: propRender("layouts", "float", FloatDemo) };
export const Clear: Story = { name: "clear", render: propRender("layouts", "clear") };
export const Isolation: Story = { name: "isolation", render: propRender("layouts", "isolation", IsolationDemo) };
export const ObjectFit: Story = { name: "object-fit", render: propRender("layouts", "object-fit", ObjectFitDemo) };
export const ObjectPosition: Story = { name: "object-position", render: propRender("layouts", "object-position") };
export const Overflow: Story = { name: "overflow", render: propRender("layouts", "overflow", OverflowDemo) };
export const Position: Story = { name: "position", render: propRender("layouts", "position", PositionDemo) };
export const Visibility: Story = { name: "visibility", render: propRender("layouts", "visibility", VisibilityDemo) };
export const ZIndex: Story = { name: "z-index", render: propRender("layouts", "z-index") };
export const Inset: Story = { name: "inset", render: propRender("layouts", "inset") };
export const AspectRatio: Story = { name: "aspect-ratio", render: propRender("layouts", "aspect-ratio", AspectRatioDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("layouts", "container-type") };
export const ContainerName: Story = { name: "container-name", render: propRender("layouts", "container-name") };
export const AnchorName: Story = { name: "anchor-name", render: propRender("layouts", "anchor-name") };
export const PositionAnchor: Story = { name: "position-anchor", render: propRender("layouts", "position-anchor") };
export const PositionArea: Story = { name: "position-area", render: propRender("layouts", "position-area") };
export const OverflowAnchor: Story = { name: "overflow-anchor", render: propRender("layouts", "overflow-anchor") };
export const OverflowClipMargin: Story = { name: "overflow-clip-margin", render: propRender("layouts", "overflow-clip-margin") };
