import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { BackgroundGradientsDemo } from "./BackgroundGradientsDemo";

const meta = {
  title: "rules/background-gradients",
  component: BackgroundGradientsDemo,
} satisfies Meta<typeof BackgroundGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(BackgroundGradientsDemo) };
export const Gradient: Story = { name: "gradient", render: propRender("background-gradients", "gradient") };
export const GradientStops: Story = { name: "gradient-stops", render: propRender("background-gradients", "gradient-stops") };
export const BgLinearTo: Story = { name: "bg-linear-to", render: propRender("background-gradients", "bg-linear-to") };
export const BgRadialAt: Story = { name: "bg-radial-at", render: propRender("background-gradients", "bg-radial-at") };
export const BgConicAt: Story = { name: "bg-conic-at", render: propRender("background-gradients", "bg-conic-at") };
export const BgFromPosition: Story = { name: "bg-from-position", render: propRender("background-gradients", "bg-from-position") };
export const BgViaPosition: Story = { name: "bg-via-position", render: propRender("background-gradients", "bg-via-position") };
export const BgToPosition: Story = { name: "bg-to-position", render: propRender("background-gradients", "bg-to-position") };
