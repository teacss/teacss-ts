import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo } from "../a11y/A11yDemo";
import { AccentColorDemo, AppearanceDemo, CaretColorDemo, CaretShapeDemo, ColorSchemeDemo, CursorDemo, FieldSizingDemo, PointerEventsDemo, PrintColorAdjustDemo, ResizeDemo, TouchActionDemo, UserDragDemo, UserSelectDemo } from "./InteractivityDemo";

const meta = {
  title: "standard/interactivity",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cursor: Story = { name: "cursor", render: propRender("interactivity", "cursor", CursorDemo) };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("interactivity", "pointer-events", PointerEventsDemo) };
export const UserSelect: Story = { name: "user-select", render: propRender("interactivity", "user-select", UserSelectDemo) };
export const UserDrag: Story = { name: "user-drag", render: propRender("interactivity", "user-drag", UserDragDemo) };
export const TouchAction: Story = { name: "touch-action", render: propRender("interactivity", "touch-action", TouchActionDemo) };
export const Resize: Story = { name: "resize", render: propRender("interactivity", "resize", ResizeDemo) };
export const Interactivity: Story = { name: "interactivity", render: propRender("interactivity", "interactivity") };
export const InterestDelay: Story = { name: "interest-delay", render: propRender("interactivity", "interest-delay") };
export const InterestDelayStart: Story = { name: "interest-delay-start", render: propRender("interactivity", "interest-delay-start") };
export const InterestDelayEnd: Story = { name: "interest-delay-end", render: propRender("interactivity", "interest-delay-end") };
export const WindowDrag: Story = { name: "window-drag", render: propRender("interactivity", "window-drag") };
export const Appearance: Story = { name: "appearance", render: propRender("interactivity", "appearance", AppearanceDemo) };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("interactivity", "field-sizing", FieldSizingDemo) };
export const AccentColor: Story = { name: "accent-color", render: propRender("interactivity", "accent-color", AccentColorDemo) };
export const CaretColor: Story = { name: "caret-color", render: propRender("interactivity", "caret-color", CaretColorDemo) };
export const CaretShape: Story = { name: "caret-shape", render: propRender("interactivity", "caret-shape", CaretShapeDemo) };
export const CaretAnimation: Story = { name: "caret-animation", render: propRender("interactivity", "caret-animation") };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("interactivity", "color-scheme", ColorSchemeDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("interactivity", "forced-color-adjust", ForcedColorAdjustDemo) };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("interactivity", "print-color-adjust", PrintColorAdjustDemo) };
