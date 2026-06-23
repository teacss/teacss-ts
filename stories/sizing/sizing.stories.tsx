import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { HeightDemo, MaxHeightDemo, MaxWidthDemo, MinWidthDemo, SquareDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "rules/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Width: Story = { name: "width", render: propRender("sizing", "width", WidthDemo) };
export const MinWidth: Story = { name: "min-width", render: propRender("sizing", "min-width", MinWidthDemo) };
export const MaxWidth: Story = { name: "max-width", render: propRender("sizing", "max-width", MaxWidthDemo) };
export const Height: Story = { name: "height", render: propRender("sizing", "height", HeightDemo) };
export const MinHeight: Story = { name: "min-height", render: propRender("sizing", "min-height") };
export const MaxHeight: Story = { name: "max-height", render: propRender("sizing", "max-height", MaxHeightDemo) };
export const Square: Story = { name: "square", render: propRender("sizing", "square", SquareDemo) };
export const MinSquare: Story = { name: "min-square", render: propRender("sizing", "min-square") };
export const MaxSquare: Story = { name: "max-square", render: propRender("sizing", "max-square") };
export const InlineSize: Story = { name: "inline-size", render: propRender("sizing", "inline-size") };
export const BlockSize: Story = { name: "block-size", render: propRender("sizing", "block-size") };
export const MinInlineSize: Story = { name: "min-inline-size", render: propRender("sizing", "min-inline-size") };
export const MaxInlineSize: Story = { name: "max-inline-size", render: propRender("sizing", "max-inline-size") };
export const MinBlockSize: Story = { name: "min-block-size", render: propRender("sizing", "min-block-size") };
export const MaxBlockSize: Story = { name: "max-block-size", render: propRender("sizing", "max-block-size") };
