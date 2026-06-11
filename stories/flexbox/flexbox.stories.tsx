import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { FlexboxDemo } from "./FlexboxDemo";

const meta = {
  title: "rules/flexbox",
  component: FlexboxDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FlexboxDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Flexbox: Story = {
  name: "flexbox",
  render: () => (
    <>
      <FlexboxDemo />
      <VocabTable rows={tables["flexbox"]} />
    </>
  ),
};
