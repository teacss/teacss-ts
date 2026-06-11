import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { BordersDemo } from "./BordersDemo";

const meta = {
  title: "rules/borders",
  component: BordersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BordersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Borders: Story = {
  name: "borders",
  render: () => (
    <>
      <BordersDemo />
      <VocabTable rows={tables["borders"]} />
    </>
  ),
};
