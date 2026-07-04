import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MinIntrinsicSizingDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "standard/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Width: Story = standardStory("sizing", "width", WidthDemo);
export const Height: Story = standardStory("sizing", "height", HeightDemo);
export const InlineSize: Story = standardStory("sizing", "inline-size", InlineSizeDemo);
export const BlockSize: Story = standardStory("sizing", "block-size", BlockSizeDemo);
export const MinIntrinsicSizing: Story = standardStory("sizing", "min-intrinsic-sizing", MinIntrinsicSizingDemo);
export const InterpolateSize: Story = standardStory("sizing", "interpolate-size", InterpolateSizeDemo);
