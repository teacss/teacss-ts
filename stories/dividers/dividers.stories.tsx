import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/dividers",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DivideWidth: Story = { name: "divide-width", render: propRender("dividers", "divide-width") };
export const DivideStyle: Story = { name: "divide-style", render: propRender("dividers", "divide-style") };
export const DivideColor: Story = { name: "divide-color", render: propRender("dividers", "divide-color") };
