import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo, ScreenReaderDemo } from "./A11yDemo";

const meta = {
  title: "standard rules/a11y",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScreenReader: Story = { name: "screen-reader", render: propRender("a11y", "screen-reader", ScreenReaderDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("a11y", "forced-color-adjust", ForcedColorAdjustDemo) };
