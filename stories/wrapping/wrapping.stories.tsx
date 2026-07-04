import type { Meta, StoryObj } from "@storybook/react";
import { BorderBoundaryDemo, ShapeImageThresholdDemo, ShapeInsideDemo, ShapeMarginDemo, ShapeOutsideDemo, WrapFlowDemo, WrapThroughDemo } from "../_shared/LayoutContextDemos";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/wrapping",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShapeOutside: Story = { name: "shape-outside", render: propRender("wrapping", "shape-outside", ShapeOutsideDemo) };
export const ShapeInside: Story = { name: "shape-inside", render: propRender("wrapping", "shape-inside", ShapeInsideDemo) };
export const ShapeMargin: Story = { name: "shape-margin", render: propRender("wrapping", "shape-margin", ShapeMarginDemo) };
export const ShapeImageThreshold: Story = { name: "shape-image-threshold", render: propRender("wrapping", "shape-image-threshold", ShapeImageThresholdDemo) };
export const BorderBoundary: Story = { name: "border-boundary", render: propRender("wrapping", "border-boundary", BorderBoundaryDemo) };
export const WrapFlow: Story = { name: "wrap-flow", render: propRender("wrapping", "wrap-flow", WrapFlowDemo) };
export const WrapThrough: Story = { name: "wrap-through", render: propRender("wrapping", "wrap-through", WrapThroughDemo) };
