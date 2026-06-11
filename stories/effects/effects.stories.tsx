import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { EffectsDemo } from "./EffectsDemo";

const meta = {
  title: "rules/effects",
  component: EffectsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof EffectsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Effects: Story = {
  name: "effects",
  render: () => (
    <>
      <EffectsDemo />
      <VocabTable rows={tables["effects"]} />
    </>
  ),
};
