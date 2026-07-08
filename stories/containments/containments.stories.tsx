import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo, MinIntrinsicSizingDemo } from "./ContainmentDemo";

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
export const ContainIntrinsicWidth: Story = standardStory("containments", "contain-intrinsic-width", ContainIntrinsicWidthDemo);
export const ContainIntrinsicHeight: Story = standardStory("containments", "contain-intrinsic-height", ContainIntrinsicHeightDemo);
export const ContainIntrinsicBlockSize: Story = standardStory("containments", "contain-intrinsic-block-size", ContainIntrinsicBlockSizeDemo);
export const ContainIntrinsicInlineSize: Story = standardStory("containments", "contain-intrinsic-inline-size", ContainIntrinsicInlineSizeDemo);
export const MinIntrinsicSizing: Story = standardStory("containments", "min-intrinsic-sizing", MinIntrinsicSizingDemo);
