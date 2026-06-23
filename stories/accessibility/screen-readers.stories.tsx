import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ForcedColorAdjustDemo, ScreenReaderDemo } from "./ScreenReadersDemo";

const meta = {
  title: "rules/accessibility",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("accessibility", "forced-color-adjust", ForcedColorAdjustDemo) };
export const ScreenReader: Story = { name: "screen-reader", render: propRender("accessibility", "screen-reader", ScreenReaderDemo) };
