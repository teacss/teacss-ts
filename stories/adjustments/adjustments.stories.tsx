import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo } from "../a11y/A11yDemo";
import { AccentColorDemo, AppearanceDemo, CaretColorDemo, CaretShapeDemo, ColorSchemeDemo, FieldSizingDemo, PrintColorAdjustDemo } from "../interactivity/InteractivityDemo";

const meta = {
  title: "standard/adjustments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Appearance: Story = { name: "appearance", render: propRender("adjustments", "appearance", AppearanceDemo) };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("adjustments", "field-sizing", FieldSizingDemo) };
export const AccentColor: Story = { name: "accent-color", render: propRender("adjustments", "accent-color", AccentColorDemo) };
export const CaretColor: Story = { name: "caret-color", render: propRender("adjustments", "caret-color", CaretColorDemo) };
export const CaretShape: Story = { name: "caret-shape", render: propRender("adjustments", "caret-shape", CaretShapeDemo) };
export const CaretAnimation: Story = { name: "caret-animation", render: propRender("adjustments", "caret-animation") };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("adjustments", "color-scheme", ColorSchemeDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("adjustments", "forced-color-adjust", ForcedColorAdjustDemo) };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("adjustments", "print-color-adjust", PrintColorAdjustDemo) };
