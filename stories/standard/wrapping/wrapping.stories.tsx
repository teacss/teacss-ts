import type { Meta, StoryObj } from "@storybook/react";
import { BorderBoundaryDemo, ShapeImageThresholdDemo, ShapeInsideDemo, ShapeMarginDemo, ShapeOutsideDemo, WrapFlowDemo, WrapThroughDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStory } from "../_vocab/standardStory";

const meta = {
  title: "standard/wrapping",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShapeOutside: Story = standardStory("wrapping", "shape-outside", ShapeOutsideDemo);
export const ShapeInside: Story = standardStory("wrapping", "shape-inside", ShapeInsideDemo);
export const ShapeMargin: Story = standardStory("wrapping", "shape-margin", ShapeMarginDemo);
export const ShapeImageThreshold: Story = standardStory("wrapping", "shape-image-threshold", ShapeImageThresholdDemo);
export const BorderBoundary: Story = standardStory("wrapping", "border-boundary", BorderBoundaryDemo);
export const WrapFlow: Story = standardStory("wrapping", "wrap-flow", WrapFlowDemo);
export const WrapThrough: Story = standardStory("wrapping", "wrap-through", WrapThroughDemo);
