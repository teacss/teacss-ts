import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { InteractivityDemo } from "./InteractivityDemo";

const meta = {
  title: "rules/interactivity",
  component: InteractivityDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof InteractivityDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(InteractivityDemo) };
export const Appearance: Story = { name: "appearance", render: propRender("interactivity", "appearance") };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("interactivity", "color-scheme") };
export const Cursor: Story = { name: "cursor", render: propRender("interactivity", "cursor") };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("interactivity", "field-sizing") };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("interactivity", "pointer-events") };
export const Resize: Story = { name: "resize", render: propRender("interactivity", "resize") };
export const TouchAction: Story = { name: "touch-action", render: propRender("interactivity", "touch-action") };
export const UserSelect: Story = { name: "user-select", render: propRender("interactivity", "user-select") };
export const UserDrag: Story = { name: "user-drag", render: propRender("interactivity", "user-drag") };
export const CaretShape: Story = { name: "caret-shape", render: propRender("interactivity", "caret-shape") };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("interactivity", "print-color-adjust") };
export const AccentColor: Story = { name: "accent-color", render: propRender("interactivity", "accent-color") };
export const CaretColor: Story = { name: "caret-color", render: propRender("interactivity", "caret-color") };
