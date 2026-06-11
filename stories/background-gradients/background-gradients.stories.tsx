import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { BackgroundGradientsDemo } from "./BackgroundGradientsDemo";

const meta = {
  title: "rules/background-gradients",
  component: BackgroundGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackgroundGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(BackgroundGradientsDemo) };
export const Gradient: Story = { name: "gradient", render: propRender("background-gradients", "gradient") };
export const GradientStops: Story = { name: "gradient-stops", render: propRender("background-gradients", "gradient-stops") };
