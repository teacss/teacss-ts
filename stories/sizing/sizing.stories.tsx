import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, MaxBlockSizeDemo, MaxHeightDemo, MaxInlineSizeDemo, MaxSquareDemo, MaxWidthDemo, MinBlockSizeDemo, MinHeightDemo, MinInlineSizeDemo, MinSquareDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "standard/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Width: Story = { name: "width", render: () => <WidthDemo /> };
export const Height: Story = { name: "height", render: () => <HeightDemo /> };
export const MinWidth: Story = { name: "min-width", render: () => <MinWidthDemo /> };
export const MaxWidth: Story = { name: "max-width", render: () => <MaxWidthDemo /> };
export const MinHeight: Story = { name: "min-height", render: () => <MinHeightDemo /> };
export const MaxHeight: Story = { name: "max-height", render: () => <MaxHeightDemo /> };
export const InlineSize: Story = { name: "inline-size", render: () => <InlineSizeDemo /> };
export const BlockSize: Story = { name: "block-size", render: () => <BlockSizeDemo /> };
export const MinInlineSize: Story = { name: "min-inline-size", render: () => <MinInlineSizeDemo /> };
export const MaxInlineSize: Story = { name: "max-inline-size", render: () => <MaxInlineSizeDemo /> };
export const MinBlockSize: Story = { name: "min-block-size", render: () => <MinBlockSizeDemo /> };
export const MaxBlockSize: Story = { name: "max-block-size", render: () => <MaxBlockSizeDemo /> };
export const Square: Story = { name: "square", render: () => <SquareDemo /> };
export const MinSquare: Story = { name: "min-square", render: () => <MinSquareDemo /> };
export const MaxSquare: Story = { name: "max-square", render: () => <MaxSquareDemo /> };
export const MinIntrinsicSizing: Story = { name: "min-intrinsic-sizing", render: propRender("sizing", "min-intrinsic-sizing") };
export const InterpolateSize: Story = { name: "interpolate-size", render: propRender("sizing", "interpolate-size") };
