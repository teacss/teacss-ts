import type { Meta, StoryObj } from "@storybook/react";
import { ContainerNameDemo, ContainerTypeDemo } from "../layout/LayoutsDemo";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "rules/containment",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ContainerType: Story = { name: "container-type", render: propRender("containment", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("containment", "container-name", ContainerNameDemo) };
