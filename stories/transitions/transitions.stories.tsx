import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { TransitionsDemo } from "./TransitionsDemo";

const meta = {
  title: "rules/transitions",
  component: TransitionsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransitionsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Transitions: Story = {
  name: "transitions",
  render: () => (
    <>
      <TransitionsDemo />
      <VocabTable rows={tables["transitions"]} />
    </>
  ),
};
