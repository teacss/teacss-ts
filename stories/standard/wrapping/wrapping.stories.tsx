import type { Meta, StoryObj } from "@storybook/react";
import { BorderBoundaryDemo, ShapeImageThresholdDemo, ShapeInsideDemo, ShapeMarginDemo, ShapeOutsideDemo, WrapFlowDemo, WrapThroughDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStories } from "../_vocab/standardStory";

const meta = {
  title: "standard/wrapping",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("wrapping");

export const ShapeOutside: Story = story("shape-outside", ShapeOutsideDemo);
export const ShapeInside: Story = story("shape-inside", ShapeInsideDemo);
export const ShapeMargin: Story = story("shape-margin", ShapeMarginDemo);
export const ShapeImageThreshold: Story = story("shape-image-threshold", ShapeImageThresholdDemo);
export const BorderBoundary: Story = story("border-boundary", BorderBoundaryDemo);
export const WrapFlow: Story = story("wrap-flow", WrapFlowDemo);
export const WrapThrough: Story = story("wrap-through", WrapThroughDemo);
