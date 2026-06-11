import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { SizingDemo } from "./SizingDemo";

const meta = {
  title: "rules/sizing",
  component: SizingDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SizingDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Sizing: Story = {
  name: "sizing",
  render: () => (
    <>
      <SizingDemo />
      <VocabTable rows={tables["sizing"]} />
    </>
  ),
};
