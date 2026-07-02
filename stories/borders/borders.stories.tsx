import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/borders",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Border: Story = { name: "border", render: propRender("borders", "border") };
export const BorderWidth: Story = { name: "border-width", render: propRender("borders", "border-width") };
export const BorderStyle: Story = { name: "border-style", render: propRender("borders", "border-style") };
export const BorderColor: Story = { name: "border-color", render: propRender("borders", "border-color") };
export const BorderShape: Story = { name: "border-shape", render: propRender("borders", "border-shape") };
export const BorderImage: Story = { name: "border-image", render: propRender("borders", "border-image") };
export const BorderImageSource: Story = { name: "border-image-source", render: propRender("borders", "border-image-source") };
export const BorderImageSlice: Story = { name: "border-image-slice", render: propRender("borders", "border-image-slice") };
export const BorderImageWidth: Story = { name: "border-image-width", render: propRender("borders", "border-image-width") };
export const BorderImageOutset: Story = { name: "border-image-outset", render: propRender("borders", "border-image-outset") };
export const BorderRepeat: Story = { name: "border-repeat", render: propRender("borders", "border-repeat") };
export const BorderRadius: Story = { name: "border-radius", render: propRender("borders", "border-radius") };
export const Corner: Story = { name: "corner", render: propRender("borders", "corner") };
export const CornerShape: Story = { name: "corner-shape", render: propRender("borders", "corner-shape") };
