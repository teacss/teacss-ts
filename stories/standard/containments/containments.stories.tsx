import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo, InterpolateSizeDemo, MinIntrinsicSizingDemo } from "./ContainmentDemo";

const meta = {
  title: "standard/containments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("containments");

export const Contain: Story = story("contain", ContainDemo);
export const ContentVisibility: Story = story("content-visibility", ContentVisibilityDemo);
export const ContainerType: Story = story("container-type", ContainerTypeDemo);
export const ContainerName: Story = story("container-name", ContainerNameDemo);
export const ContainIntrinsicWidth: Story = story("contain-intrinsic-width", ContainIntrinsicWidthDemo);
export const ContainIntrinsicHeight: Story = story("contain-intrinsic-height", ContainIntrinsicHeightDemo);
export const ContainIntrinsicBlockSize: Story = story("contain-intrinsic-block-size", ContainIntrinsicBlockSizeDemo);
export const ContainIntrinsicInlineSize: Story = story("contain-intrinsic-inline-size", ContainIntrinsicInlineSizeDemo);
export const MinIntrinsicSizing: Story = story("min-intrinsic-sizing", MinIntrinsicSizingDemo);
export const InterpolateSize: Story = story("interpolate-size", InterpolateSizeDemo);
