import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { ScreenReadersDemo } from "./ScreenReadersDemo";

const meta = {
  title: "rules/accessibility",
  component: ScreenReadersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScreenReadersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(ScreenReadersDemo) };
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("accessibility", "forced-color-adjust") };
export const ScreenReader: Story = { name: "screen-reader", render: propRender("accessibility", "screen-reader") };
