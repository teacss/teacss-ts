import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo } from "../a11y/A11yDemo";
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
  title: "standard/adjustment",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cursor: Story = { name: "cursor", render: propRender("adjustment", "cursor", CursorDemo) };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("adjustment", "pointer-events", PointerEventsDemo) };
export const UserSelect: Story = { name: "user-select", render: propRender("adjustment", "user-select", UserSelectDemo) };
export const UserDrag: Story = { name: "user-drag", render: propRender("adjustment", "user-drag", UserDragDemo) };
export const TouchAction: Story = { name: "touch-action", render: propRender("adjustment", "touch-action", TouchActionDemo) };
export const Resize: Story = { name: "resize", render: propRender("adjustment", "resize", ResizeDemo) };
export const Interactivity: Story = { name: "interactivity", render: propRender("adjustment", "interactivity", InteractivityControlDemo) };
export const InterestDelay: Story = { name: "interest-delay", render: propRender("adjustment", "interest-delay", InterestDelayDemo) };
export const InterestDelayStart: Story = { name: "interest-delay-start", render: propRender("adjustment", "interest-delay-start", InterestDelayStartDemo) };
export const InterestDelayEnd: Story = { name: "interest-delay-end", render: propRender("adjustment", "interest-delay-end", InterestDelayEndDemo) };
export const WindowDrag: Story = { name: "window-drag", render: propRender("adjustment", "window-drag", WindowDragDemo) };
export const Appearance: Story = { name: "appearance", render: propRender("adjustment", "appearance", AppearanceDemo) };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("adjustment", "field-sizing", FieldSizingDemo) };
export const AccentColor: Story = { name: "accent-color", render: propRender("adjustment", "accent-color", AccentColorDemo) };
export const CaretColor: Story = { name: "caret-color", render: propRender("adjustment", "caret-color", CaretColorDemo) };
export const CaretShape: Story = { name: "caret-shape", render: propRender("adjustment", "caret-shape", CaretShapeDemo) };
export const CaretAnimation: Story = { name: "caret-animation", render: propRender("adjustment", "caret-animation", CaretAnimationDemo) };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("adjustment", "color-scheme", ColorSchemeDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("adjustment", "forced-color-adjust", ForcedColorAdjustDemo) };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("adjustment", "print-color-adjust", PrintColorAdjustDemo) };
