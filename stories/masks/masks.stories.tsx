import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { MasksDemo } from "./MasksDemo";

const meta = {
  title: "rules/masks",
  component: MasksDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MasksDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Masks: Story = {
  name: "masks",
  render: () => (
    <>
      <MasksDemo />
      <VocabTable rows={tables["masks"]} />
    </>
  ),
};
