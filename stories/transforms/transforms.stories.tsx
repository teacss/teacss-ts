import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { TransformsDemo } from "./TransformsDemo";

const meta = {
  title: "rules/transforms",
  component: TransformsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransformsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Transforms: Story = {
  name: "transforms",
  render: () => (
    <>
      <TransformsDemo />
      <VocabTable rows={tables["transforms"]} />
    </>
  ),
};
