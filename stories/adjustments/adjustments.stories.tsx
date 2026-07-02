import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/adjustments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Appearance: Story = { name: "appearance", render: propRender("adjustments", "appearance") };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("adjustments", "field-sizing") };
export const AccentColor: Story = { name: "accent-color", render: propRender("adjustments", "accent-color") };
export const CaretColor: Story = { name: "caret-color", render: propRender("adjustments", "caret-color") };
export const CaretShape: Story = { name: "caret-shape", render: propRender("adjustments", "caret-shape") };
export const CaretAnimation: Story = { name: "caret-animation", render: propRender("adjustments", "caret-animation") };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("adjustments", "color-scheme") };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("adjustments", "forced-color-adjust") };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("adjustments", "print-color-adjust") };
