import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { InteractivityDemo } from "./InteractivityDemo";

const meta = {
  title: "rules/interactivity",
  component: InteractivityDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof InteractivityDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Interactivity: Story = {
  name: "interactivity",
  render: () => (
    <>
      <InteractivityDemo />
      <VocabTable rows={tables["interactivity"]} />
    </>
  ),
};
