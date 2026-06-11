import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { MaskGradientsDemo } from "./MaskGradientsDemo";

const meta = {
  title: "rules/mask-gradients",
  component: MaskGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MaskGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(MaskGradientsDemo) };
export const MaskGradient: Story = { name: "mask-gradient", render: propRender("mask-gradients", "mask-gradient") };
export const MaskStops: Story = { name: "mask-stops", render: propRender("mask-gradients", "mask-stops") };
