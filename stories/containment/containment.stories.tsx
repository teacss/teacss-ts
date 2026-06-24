import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContainerNameDemo, ContainerTypeDemo } from "../layout/LayoutsDemo";
import { ContainDemo } from "../rendering/OptimizationDemo";
import { ContentVisibilityDemo } from "../typography/TypographyDemo";

const meta = {
  title: "rules/containment",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Contain: Story = { name: "contain", render: propRender("containment", "contain", ContainDemo) };
export const ContentVisibility: Story = { name: "content-visibility", render: propRender("containment", "content-visibility", ContentVisibilityDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("containment", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("containment", "container-name", ContainerNameDemo) };
