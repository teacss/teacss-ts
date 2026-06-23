import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AccentColorDemo,
  AppearanceDemo,
  CaretColorDemo,
  CaretShapeDemo,
  ColorSchemeDemo,
  CursorDemo,
  FieldSizingDemo,
  PointerEventsDemo,
  PrintColorAdjustDemo,
  ResizeDemo,
  TouchActionDemo,
  UserDragDemo,
  UserSelectDemo,
} from "./InteractivityDemo";

const meta = {
  title: "rules/interactivity",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Appearance: Story = { name: "appearance", render: propRender("interactivity", "appearance", AppearanceDemo) };
export const ColorScheme: Story = { name: "color-scheme", render: propRender("interactivity", "color-scheme", ColorSchemeDemo) };
export const Cursor: Story = { name: "cursor", render: propRender("interactivity", "cursor", CursorDemo) };
export const FieldSizing: Story = { name: "field-sizing", render: propRender("interactivity", "field-sizing", FieldSizingDemo) };
export const PointerEvents: Story = { name: "pointer-events", render: propRender("interactivity", "pointer-events", PointerEventsDemo) };
export const Resize: Story = { name: "resize", render: propRender("interactivity", "resize", ResizeDemo) };
export const TouchAction: Story = { name: "touch-action", render: propRender("interactivity", "touch-action", TouchActionDemo) };
export const UserSelect: Story = { name: "user-select", render: propRender("interactivity", "user-select", UserSelectDemo) };
export const UserDrag: Story = { name: "user-drag", render: propRender("interactivity", "user-drag", UserDragDemo) };
export const CaretShape: Story = { name: "caret-shape", render: propRender("interactivity", "caret-shape", CaretShapeDemo) };
export const PrintColorAdjust: Story = { name: "print-color-adjust", render: propRender("interactivity", "print-color-adjust", PrintColorAdjustDemo) };
export const AccentColor: Story = { name: "accent-color", render: propRender("interactivity", "accent-color", AccentColorDemo) };
export const CaretColor: Story = { name: "caret-color", render: propRender("interactivity", "caret-color", CaretColorDemo) };
