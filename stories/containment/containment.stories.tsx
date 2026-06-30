import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContainDemo, ContainerNameDemo, ContainerTypeDemo, ContainIntrinsicBlockSizeDemo, ContainIntrinsicHeightDemo, ContainIntrinsicInlineSizeDemo, ContainIntrinsicSizeDemo, ContainIntrinsicWidthDemo, ContentVisibilityDemo } from "./ContainmentDemo";

const meta = {
  title: "standard rules/containment",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contain: Story = { name: "contain", render: propRender("containment", "contain", ContainDemo) };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("containment", "content-visibility", ContentVisibilityDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("containment", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("containment", "container-name", ContainerNameDemo) };
export const ContainIntrinsicSize: Story = { name: "contain-intrinsic-size", render: propRender("containment", "contain-intrinsic-size", ContainIntrinsicSizeDemo) };
export const ContainIntrinsicWidth: Story = { name: "contain-intrinsic-width", render: propRender("containment", "contain-intrinsic-width", ContainIntrinsicWidthDemo) };
export const ContainIntrinsicHeight: Story = { name: "contain-intrinsic-height", render: propRender("containment", "contain-intrinsic-height", ContainIntrinsicHeightDemo) };
export const ContainIntrinsicBlockSize: Story = { name: "contain-intrinsic-block-size", render: propRender("containment", "contain-intrinsic-block-size", ContainIntrinsicBlockSizeDemo) };
export const ContainIntrinsicInlineSize: Story = { name: "contain-intrinsic-inline-size", render: propRender("containment", "contain-intrinsic-inline-size", ContainIntrinsicInlineSizeDemo) };
