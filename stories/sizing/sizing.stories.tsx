import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { HeightDemo, InterpolateSizeDemo, MaxHeightDemo, MaxWidthDemo, MaxXSizeDemo, MaxYSizeDemo, MinHeightDemo, MinIntrinsicSizingDemo, MinWidthDemo, MinXSizeDemo, MinYSizeDemo, WidthDemo, XSizeDemo, YSizeDemo } from "./SizingDemo";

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
export const XSize: Story = standardStory("sizing", "x-size", XSizeDemo);
export const YSize: Story = standardStory("sizing", "y-size", YSizeDemo);
export const MinXSize: Story = standardStory("sizing", "min-x-size", MinXSizeDemo);
export const MaxXSize: Story = standardStory("sizing", "max-x-size", MaxXSizeDemo);
export const MinYSize: Story = standardStory("sizing", "min-y-size", MinYSizeDemo);
export const MaxYSize: Story = standardStory("sizing", "max-y-size", MaxYSizeDemo);
export const MinIntrinsicSizing: Story = standardStory("sizing", "min-intrinsic-sizing", MinIntrinsicSizingDemo);
export const InterpolateSize: Story = standardStory("sizing", "interpolate-size", InterpolateSizeDemo);
