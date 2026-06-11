import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { OptimizationDemo } from "./OptimizationDemo";

const meta = {
  title: "rules/optimization",
  component: OptimizationDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof OptimizationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Optimization: Story = { name: "optimization", render: vocabRender("optimization", OptimizationDemo) };
