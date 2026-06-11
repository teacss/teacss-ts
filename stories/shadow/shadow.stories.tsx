import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { ShadowDemo } from "./ShadowDemo";

const meta = {
  title: "rules/shadow",
  component: ShadowDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ShadowDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Shadow: Story = {
  name: "shadow",
  render: () => (
    <>
      <ShadowDemo />
      <VocabTable rows={tables["shadow"]} />
    </>
  ),
};
