import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { DivideColorDemo, DivideStyleDemo, DivideWidthDemo } from "../borders/BordersDemo";

const meta = {
  title: "standard/dividers",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DivideWidth: Story = { name: "divide-width", render: propRender("dividers", "divide-width", DivideWidthDemo) };
export const DivideStyle: Story = { name: "divide-style", render: propRender("dividers", "divide-style", DivideStyleDemo) };
export const DivideColor: Story = { name: "divide-color", render: propRender("dividers", "divide-color", DivideColorDemo) };
