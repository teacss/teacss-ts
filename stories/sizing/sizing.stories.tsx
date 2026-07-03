import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MaxBlockSizeDemo, MaxHeightDemo, MaxInlineSizeDemo, MaxSquareDemo, MaxWidthDemo, MinBlockSizeDemo, MinHeightDemo, MinInlineSizeDemo, MinIntrinsicSizingDemo, MinSquareDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "standard/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Width: Story = { name: "width", render: propRender("sizing", "width", WidthDemo) };
export const Height: Story = { name: "height", render: propRender("sizing", "height", HeightDemo) };
export const MinWidth: Story = { name: "min-width", render: propRender("sizing", "min-width", MinWidthDemo) };
export const MaxWidth: Story = { name: "max-width", render: propRender("sizing", "max-width", MaxWidthDemo) };
export const MinHeight: Story = { name: "min-height", render: propRender("sizing", "min-height", MinHeightDemo) };
export const MaxHeight: Story = { name: "max-height", render: propRender("sizing", "max-height", MaxHeightDemo) };
export const InlineSize: Story = { name: "inline-size", render: propRender("sizing", "inline-size", InlineSizeDemo) };
export const BlockSize: Story = { name: "block-size", render: propRender("sizing", "block-size", BlockSizeDemo) };
export const MinInlineSize: Story = { name: "min-inline-size", render: propRender("sizing", "min-inline-size", MinInlineSizeDemo) };
export const MaxInlineSize: Story = { name: "max-inline-size", render: propRender("sizing", "max-inline-size", MaxInlineSizeDemo) };
export const MinBlockSize: Story = { name: "min-block-size", render: propRender("sizing", "min-block-size", MinBlockSizeDemo) };
export const MaxBlockSize: Story = { name: "max-block-size", render: propRender("sizing", "max-block-size", MaxBlockSizeDemo) };
export const Square: Story = { name: "square", render: propRender("sizing", "square", SquareDemo) };
export const MinSquare: Story = { name: "min-square", render: propRender("sizing", "min-square", MinSquareDemo) };
export const MaxSquare: Story = { name: "max-square", render: propRender("sizing", "max-square", MaxSquareDemo) };
export const MinIntrinsicSizing: Story = { name: "min-intrinsic-sizing", render: propRender("sizing", "min-intrinsic-sizing", MinIntrinsicSizingDemo) };
export const InterpolateSize: Story = { name: "interpolate-size", render: propRender("sizing", "interpolate-size", InterpolateSizeDemo) };
