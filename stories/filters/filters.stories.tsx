import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { FiltersDemo } from "./FiltersDemo";

const meta = {
  title: "rules/filters",
  component: FiltersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FiltersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Filters: Story = {
  name: "filters",
  render: () => (
    <>
      <FiltersDemo />
      <VocabTable rows={tables["filters"]} />
    </>
  ),
};
