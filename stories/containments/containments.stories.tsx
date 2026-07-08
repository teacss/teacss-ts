import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo, InterpolateSizeDemo, MinIntrinsicSizingDemo } from "./ContainmentDemo";

const meta = {
  title: "standard/containments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contain: Story = standardStory("containments", "contain", ContainDemo);
export const ContentVisibility: Story = standardStory("containments", "content-visibility", ContentVisibilityDemo);
export const ContainerType: Story = standardStory("containments", "container-type", ContainerTypeDemo);
export const ContainerName: Story = standardStory("containments", "container-name", ContainerNameDemo);
export const ContainIntrinsicSize: Story = standardStory("containments", "contain-intrinsic-size", ContainIntrinsicSizeDemo);
export const ContainIntrinsicWidth: Story = standardStory("containments", "contain-intrinsic-w", ContainIntrinsicWidthDemo);
export const ContainIntrinsicHeight: Story = standardStory("containments", "contain-intrinsic-h", ContainIntrinsicHeightDemo);
export const ContainIntrinsicBlockSize: Story = standardStory("containments", "contain-intrinsic-y-size", ContainIntrinsicBlockSizeDemo);
export const ContainIntrinsicInlineSize: Story = standardStory("containments", "contain-intrinsic-x-size", ContainIntrinsicInlineSizeDemo);
export const MinIntrinsicSizing: Story = standardStory("containments", "min-intrinsic-sizing", MinIntrinsicSizingDemo);
export const InterpolateSize: Story = standardStory("containments", "interpolate-size", InterpolateSizeDemo);
