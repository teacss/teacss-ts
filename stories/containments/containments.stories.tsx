import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo } from "../containment/ContainmentDemo";

const meta = {
  title: "standard/containments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contain: Story = { name: "contain", render: propRender("containments", "contain", ContainDemo) };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("containments", "content-visibility", ContentVisibilityDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("containments", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("containments", "container-name", ContainerNameDemo) };
export const ContainIntrinsicSize: Story = { name: "contain-intrinsic-size", render: propRender("containments", "contain-intrinsic-size", ContainIntrinsicSizeDemo) };
export const ContainIntrinsicWidth: Story = { name: "contain-intrinsic-width", render: propRender("containments", "contain-intrinsic-width", ContainIntrinsicWidthDemo) };
export const ContainIntrinsicHeight: Story = { name: "contain-intrinsic-height", render: propRender("containments", "contain-intrinsic-height", ContainIntrinsicHeightDemo) };
export const ContainIntrinsicBlockSize: Story = { name: "contain-intrinsic-block-size", render: propRender("containments", "contain-intrinsic-block-size", ContainIntrinsicBlockSizeDemo) };
export const ContainIntrinsicInlineSize: Story = { name: "contain-intrinsic-inline-size", render: propRender("containments", "contain-intrinsic-inline-size", ContainIntrinsicInlineSizeDemo) };
