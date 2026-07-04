import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo } from "../navigations/A11yDemo";
import {
  AppearanceDemo,
  CaretAnimationDemo,
  CaretShapeDemo,
  CursorDemo,
  FieldSizingDemo,
  InteractivityControlDemo,
  InterestDelayDemo,
  InterestDelayEndDemo,
  InterestDelayStartDemo,
  PointerEventsDemo,
  PrintColorAdjustDemo,
  ResizeDemo,
  TouchActionDemo,
  UserDragDemo,
  UserSelectDemo,
  WindowDragDemo,
} from "./InteractivityAuthoredDemo";
import { AccentColorDemo, CaretColorDemo, ColorSchemeDemo } from "./InteractivityDemo";

const meta = {
  title: "standard/adjustments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cursor: Story = { name: "cursor", render: propRender("adjustments", "cursor", CursorDemo) };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("adjustments", "pointer-events", PointerEventsDemo) };
export const UserSelect: Story = { name: "user-select", render: propRender("adjustments", "user-select", UserSelectDemo) };
export const UserDrag: Story = { name: "user-drag", render: propRender("adjustments", "user-drag", UserDragDemo) };
export const TouchAction: Story = { name: "touch-action", render: propRender("adjustments", "touch-action", TouchActionDemo) };
export const Resize: Story = { name: "resize", render: propRender("adjustments", "resize", ResizeDemo) };
export const Interactivity: Story = { name: "interactivity", render: propRender("adjustments", "interactivity", InteractivityControlDemo) };
export const InterestDelay: Story = { name: "interest-delay", render: propRender("adjustments", "interest-delay", InterestDelayDemo) };
export const InterestDelayStart: Story = { name: "interest-delay-start", render: propRender("adjustments", "interest-delay-start", InterestDelayStartDemo) };
export const InterestDelayEnd: Story = { name: "interest-delay-end", render: propRender("adjustments", "interest-delay-end", InterestDelayEndDemo) };
export const WindowDrag: Story = { name: "window-drag", render: propRender("adjustments", "window-drag", WindowDragDemo) };
export const Appearance: Story = { name: "appearance", render: propRender("adjustments", "appearance", AppearanceDemo) };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("adjustments", "field-sizing", FieldSizingDemo) };
export const AccentColor: Story = { name: "accent-color", render: propRender("adjustments", "accent-color", AccentColorDemo) };
export const CaretColor: Story = { name: "caret-color", render: propRender("adjustments", "caret-color", CaretColorDemo) };
export const CaretShape: Story = { name: "caret-shape", render: propRender("adjustments", "caret-shape", CaretShapeDemo) };
export const CaretAnimation: Story = { name: "caret-animation", render: propRender("adjustments", "caret-animation", CaretAnimationDemo) };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("adjustments", "color-scheme", ColorSchemeDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("adjustments", "forced-color-adjust", ForcedColorAdjustDemo) };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("adjustments", "print-color-adjust", PrintColorAdjustDemo) };
