import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { MaskGradientsDemo } from "./MaskGradientsDemo";

const meta = {
  title: "rules/mask-gradients",
  component: MaskGradientsDemo,
} satisfies Meta<typeof MaskGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(MaskGradientsDemo) };
export const MaskGradient: Story = { name: "mask-gradient", render: propRender("mask-gradients", "mask-gradient") };
export const MaskStops: Story = { name: "mask-stops", render: propRender("mask-gradients", "mask-stops") };
export const MaskRadialAt: Story = { name: "mask-radial-at", render: propRender("mask-gradients", "mask-radial-at") };
export const MaskConicAt: Story = { name: "mask-conic-at", render: propRender("mask-gradients", "mask-conic-at") };
