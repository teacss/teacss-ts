import type { Meta, StoryObj } from "@storybook/react";
import { ContainerNameDemo, ContainerTypeDemo } from "../layout/LayoutsDemo";
import { ContentVisibilityDemo } from "../typography/TypographyDemo";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "rules/containment",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ContentVisibility: Story = { name: "content-visibility", render: propRender("containment", "content-visibility", ContentVisibilityDemo) };
export const ContainerType: Story = { name: "container-type", render: propRender("containment", "container-type", ContainerTypeDemo) };
export const ContainerName: Story = { name: "container-name", render: propRender("containment", "container-name", ContainerNameDemo) };
