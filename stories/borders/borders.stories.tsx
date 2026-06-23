import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { BordersDemo } from "./BordersDemo";

const meta = {
  title: "rules/borders",
  component: BordersDemo,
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
export const BorderRepeat: Story = { name: "border-repeat", render: propRender("borders", "border-repeat") };
export const OutlineOffset: Story = { name: "outline-offset", render: propRender("borders", "outline-offset") };
export const BorderImageSource: Story = { name: "border-image-source", render: propRender("borders", "border-image-source") };
export const BorderImageSlice: Story = { name: "border-image-slice", render: propRender("borders", "border-image-slice") };
export const BorderImageWidth: Story = { name: "border-image-width", render: propRender("borders", "border-image-width") };
export const BorderImageOutset: Story = { name: "border-image-outset", render: propRender("borders", "border-image-outset") };
export const BorderImage: Story = { name: "border-image", render: propRender("borders", "border-image") };
