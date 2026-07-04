import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MaxBlockSizeDemo, MaxHeightDemo, MaxInlineSizeDemo, MaxSquareDemo, MaxWidthDemo, MinBlockSizeDemo, MinHeightDemo, MinInlineSizeDemo, MinIntrinsicSizingDemo, MinSquareDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "standard/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Width: Story = standardStory("sizing", "width", WidthDemo);
export const Height: Story = standardStory("sizing", "height", HeightDemo);
export const MinWidth: Story = standardStory("sizing", "min-width", MinWidthDemo);
export const MaxWidth: Story = standardStory("sizing", "max-width", MaxWidthDemo);
export const MinHeight: Story = standardStory("sizing", "min-height", MinHeightDemo);
export const MaxHeight: Story = standardStory("sizing", "max-height", MaxHeightDemo);
export const InlineSize: Story = standardStory("sizing", "inline-size", InlineSizeDemo);
export const BlockSize: Story = standardStory("sizing", "block-size", BlockSizeDemo);
export const MinInlineSize: Story = standardStory("sizing", "min-inline-size", MinInlineSizeDemo);
export const MaxInlineSize: Story = standardStory("sizing", "max-inline-size", MaxInlineSizeDemo);
export const MinBlockSize: Story = standardStory("sizing", "min-block-size", MinBlockSizeDemo);
export const MaxBlockSize: Story = standardStory("sizing", "max-block-size", MaxBlockSizeDemo);
export const Square: Story = standardStory("sizing", "square", SquareDemo);
export const MinSquare: Story = standardStory("sizing", "min-square", MinSquareDemo);
export const MaxSquare: Story = standardStory("sizing", "max-square", MaxSquareDemo);
export const MinIntrinsicSizing: Story = standardStory("sizing", "min-intrinsic-sizing", MinIntrinsicSizingDemo);
export const InterpolateSize: Story = standardStory("sizing", "interpolate-size", InterpolateSizeDemo);
