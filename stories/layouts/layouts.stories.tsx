import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Display: Story = { name: "display", render: propRender("layouts", "display") };
export const Visibility: Story = { name: "visibility", render: propRender("layouts", "visibility") };
export const Position: Story = { name: "position", render: propRender("layouts", "position") };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("layouts", "box-sizing") };
export const Float: Story = { name: "float", render: propRender("layouts", "float") };
export const Clear: Story = { name: "clear", render: propRender("layouts", "clear") };
export const Inset: Story = { name: "inset", render: propRender("layouts", "inset") };
export const ZIndex: Story = { name: "z-index", render: propRender("layouts", "z-index") };
export const Overlay: Story = { name: "overlay", render: propRender("layouts", "overlay") };
