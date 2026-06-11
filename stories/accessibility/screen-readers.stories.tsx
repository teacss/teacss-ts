import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { ScreenReadersDemo } from "./ScreenReadersDemo";

const meta = {
  title: "rules/accessibility",
  component: ScreenReadersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScreenReadersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Accessibility: Story = {
  name: "accessibility",
  render: () => (
    <>
      <ScreenReadersDemo />
      <VocabTable rows={tables["accessibility"]} />
    </>
  ),
};
