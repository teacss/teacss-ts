import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "rules/variable",
  component: VariableDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof VariableDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Variable: Story = {
  name: "variable",
  render: () => (
    <>
      <VariableDemo />
      <VocabTable rows={tables["variable"]} />
    </>
  ),
};
