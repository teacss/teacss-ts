import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BlockSizeDemo, DimensionsDemo, HeightDemo, InlineSizeDemo, PairedSizeDemo, WidthDemo } from "./SizingDemo";

const meta = {
  title: "standard/sizing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("sizing");

export const Width: Story = story("width", WidthDemo);
export const Height: Story = story("height", HeightDemo);
export const InlineSize: Story = story("inline-size", InlineSizeDemo);
export const BlockSize: Story = story("block-size", BlockSizeDemo);
export const Dimensions: Story = story("dimensions", DimensionsDemo);
export const Size: Story = story("size", PairedSizeDemo);
