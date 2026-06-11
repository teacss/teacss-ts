import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { ScrollDemo } from "./ScrollDemo";

const meta = {
  title: "rules/scroll",
  component: ScrollDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScrollDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Scroll: Story = {
  name: "scroll",
  render: () => (
    <>
      <ScrollDemo />
      <VocabTable rows={tables["scroll"]} />
    </>
  ),
};
