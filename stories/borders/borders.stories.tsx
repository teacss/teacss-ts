import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { BordersDemo } from "./BordersDemo";

const meta = {
  title: "rules/borders",
  component: BordersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BordersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(BordersDemo) };
export const BorderWidth: Story = { name: "border-width", render: propRender("borders", "border-width") };
export const BorderColor: Story = { name: "border-color", render: propRender("borders", "border-color") };
export const BorderStyle: Story = { name: "border-style", render: propRender("borders", "border-style") };
export const BorderRadius: Story = { name: "border-radius", render: propRender("borders", "border-radius") };
export const OutlineWidth: Story = { name: "outline-width", render: propRender("borders", "outline-width") };
export const OutlineStyle: Story = { name: "outline-style", render: propRender("borders", "outline-style") };
export const OutlineColor: Story = { name: "outline-color", render: propRender("borders", "outline-color") };
export const DivideWidth: Story = { name: "divide-width", render: propRender("borders", "divide-width") };
export const DivideStyle: Story = { name: "divide-style", render: propRender("borders", "divide-style") };
export const DivideColor: Story = { name: "divide-color", render: propRender("borders", "divide-color") };
export const BorderImageRepeat: Story = { name: "border-image-repeat", render: propRender("borders", "border-image-repeat") };
