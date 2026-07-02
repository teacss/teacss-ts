import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/outlines",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = { name: "outline", render: propRender("outlines", "outline") };
export const OutlineWidth: Story = { name: "outline-width", render: propRender("outlines", "outline-width") };
export const OutlineStyle: Story = { name: "outline-style", render: propRender("outlines", "outline-style") };
export const OutlineColor: Story = { name: "outline-color", render: propRender("outlines", "outline-color") };
export const OutlineOffset: Story = { name: "outline-offset", render: propRender("outlines", "outline-offset") };
