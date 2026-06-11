import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { OptimizationDemo } from "./OptimizationDemo";

const meta = {
  title: "rules/optimization",
  component: OptimizationDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof OptimizationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(OptimizationDemo) };
export const WillChange: Story = { name: "will-change", render: propRender("optimization", "will-change") };
export const Contain: Story = { name: "contain", render: propRender("optimization", "contain") };
export const TextRendering: Story = { name: "text-rendering", render: propRender("optimization", "text-rendering") };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("optimization", "image-rendering") };
