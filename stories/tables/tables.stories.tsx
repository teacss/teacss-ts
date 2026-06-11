import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { TablesDemo } from "./TablesDemo";

const meta = {
  title: "rules/tables",
  component: TablesDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TablesDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Tables: Story = {
  name: "tables",
  render: () => (
    <>
      <TablesDemo />
      <VocabTable rows={tables["tables"]} />
    </>
  ),
};
