import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { TextsDemo } from "./TextsDemo";

const meta = {
  title: "rules/texts",
  component: TextsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TextsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Texts: Story = {
  name: "texts",
  render: () => (
    <>
      <TextsDemo />
      <VocabTable rows={tables["texts"]} />
    </>
  ),
};
