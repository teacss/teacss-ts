import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ForcedColorAdjustDemo } from "../navigations/A11yDemo";
import { AppearanceDemo, CaretAnimationDemo, CaretShapeDemo, CursorDemo, FieldSizingDemo, InteractivityControlDemo, InterestDelayEndDemo, InterestDelayStartDemo, PointerEventsDemo, PrintColorAdjustDemo, ResizeDemo, TouchActionDemo, UserSelectDemo, WindowDragDemo } from "./InteractivityAuthoredDemo";
import { AccentColorDemo, CaretColorDemo, ColorSchemeDemo } from "./InteractivityDemo";

const meta = {
  title: "standard/adjustments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("adjustments");

export const Cursor: Story = story("cursor", CursorDemo);
export const PointerEvents: Story = story("pointer-events", PointerEventsDemo);
export const UserSelect: Story = story("user-select", UserSelectDemo);
export const TouchAction: Story = story("touch-action", TouchActionDemo);
export const Resize: Story = story("resize", ResizeDemo);
export const Interactivity: Story = story("interactivity", InteractivityControlDemo);
export const InterestDelayStart: Story = story("interest-delay-start", InterestDelayStartDemo);
export const InterestDelayEnd: Story = story("interest-delay-end", InterestDelayEndDemo);
export const WindowDrag: Story = story("window-drag", WindowDragDemo);
export const Appearance: Story = story("appearance", AppearanceDemo);
export const FieldSizing: Story = story("field-sizing", FieldSizingDemo);
export const AccentColor: Story = story("accent-color", AccentColorDemo);
export const CaretColor: Story = story("caret-color", CaretColorDemo);
export const CaretShape: Story = story("caret-shape", CaretShapeDemo);
export const CaretAnimation: Story = story("caret-animation", CaretAnimationDemo);
export const ColorScheme: Story = story("color-scheme", ColorSchemeDemo);
export const ForcedColorAdjust: Story = story("forced-color-adjust", ForcedColorAdjustDemo);
export const PrintColorAdjust: Story = story("print-color-adjust", PrintColorAdjustDemo);
