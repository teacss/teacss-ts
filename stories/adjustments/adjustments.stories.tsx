import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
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

export const Cursor: Story = standardStory("adjustments", "cursor", CursorDemo);
export const PointerEvents: Story = standardStory("adjustments", "pointer-events", PointerEventsDemo);
export const UserSelect: Story = standardStory("adjustments", "user-select", UserSelectDemo);
export const UserDrag: Story = standardStory("adjustments", "user-drag", UserDragDemo);
export const TouchAction: Story = standardStory("adjustments", "touch-action", TouchActionDemo);
export const Resize: Story = standardStory("adjustments", "resize", ResizeDemo);
export const Interactivity: Story = standardStory("adjustments", "interactivity", InteractivityControlDemo);
export const InterestDelay: Story = standardStory("adjustments", "interest-delay", InterestDelayDemo);
export const InterestDelayStart: Story = standardStory("adjustments", "interest-delay-start", InterestDelayStartDemo);
export const InterestDelayEnd: Story = standardStory("adjustments", "interest-delay-end", InterestDelayEndDemo);
export const WindowDrag: Story = standardStory("adjustments", "window-drag", WindowDragDemo);
export const Appearance: Story = standardStory("adjustments", "appearance", AppearanceDemo);
export const FieldSizing: Story = standardStory("adjustments", "field-sizing", FieldSizingDemo);
export const AccentColor: Story = standardStory("adjustments", "accent-color", AccentColorDemo);
export const CaretColor: Story = standardStory("adjustments", "caret-color", CaretColorDemo);
export const CaretShape: Story = standardStory("adjustments", "caret-shape", CaretShapeDemo);
export const CaretAnimation: Story = standardStory("adjustments", "caret-animation", CaretAnimationDemo);
export const ColorScheme: Story = standardStory("adjustments", "color-scheme", ColorSchemeDemo);
export const ForcedColorAdjust: Story = standardStory("adjustments", "forced-color-adjust", ForcedColorAdjustDemo);
export const PrintColorAdjust: Story = standardStory("adjustments", "print-color-adjust", PrintColorAdjustDemo);
