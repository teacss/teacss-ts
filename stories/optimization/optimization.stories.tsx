import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { OptimizationDemo } from "./OptimizationDemo";

const meta = {
  title: "rules/optimization",
  component: OptimizationDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof OptimizationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Optimization: Story = {
  name: "optimization",
  render: () => (
    <>
      <OptimizationDemo />
      <VocabTable rows={tables["optimization"]} />
    </>
  ),
};
