import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MaskConicAtDemo, MaskGradientDemo, MaskRadialAtDemo, MaskStopsDemo } from "./MaskGradientsDemo";

const meta = {
  title: "rules/mask-gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const MaskGradient: Story = { name: "mask-gradient", render: propRender("mask-gradients", "mask-gradient", MaskGradientDemo) };
export const MaskStops: Story = { name: "mask-stops", render: propRender("mask-gradients", "mask-stops", MaskStopsDemo) };
export const MaskRadialAt: Story = { name: "mask-radial-at", render: propRender("mask-gradients", "mask-radial-at", MaskRadialAtDemo) };
export const MaskConicAt: Story = { name: "mask-conic-at", render: propRender("mask-gradients", "mask-conic-at", MaskConicAtDemo) };
