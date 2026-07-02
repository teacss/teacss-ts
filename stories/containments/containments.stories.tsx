import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/containments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contain: Story = { name: "contain", render: propRender("containments", "contain") };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("containments", "content-visibility") };
export const ContainerType: Story = { name: "container-type", render: propRender("containments", "container-type") };
export const ContainerName: Story = { name: "container-name", render: propRender("containments", "container-name") };
export const ContainIntrinsicSize: Story = { name: "contain-intrinsic-size", render: propRender("containments", "contain-intrinsic-size") };
export const ContainIntrinsicWidth: Story = { name: "contain-intrinsic-width", render: propRender("containments", "contain-intrinsic-width") };
export const ContainIntrinsicHeight: Story = { name: "contain-intrinsic-height", render: propRender("containments", "contain-intrinsic-height") };
export const ContainIntrinsicBlockSize: Story = { name: "contain-intrinsic-block-size", render: propRender("containments", "contain-intrinsic-block-size") };
export const ContainIntrinsicInlineSize: Story = { name: "contain-intrinsic-inline-size", render: propRender("containments", "contain-intrinsic-inline-size") };
