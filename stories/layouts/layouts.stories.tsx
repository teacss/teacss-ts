import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { LayoutsDemo } from "./LayoutsDemo";

const meta = {
  title: "rules/layouts",
  component: LayoutsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof LayoutsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Layouts: Story = {
  name: "layouts",
  render: () => (
    <>
      <LayoutsDemo />
      <VocabTable rows={tables["layouts"]} />
    </>
  ),
};
