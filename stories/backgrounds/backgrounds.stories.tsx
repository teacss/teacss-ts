import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { BackgroundsDemo } from "./BackgroundsDemo";

const meta = {
  title: "rules/backgrounds",
  component: BackgroundsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackgroundsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Backgrounds: Story = {
  name: "backgrounds",
  render: () => (
    <>
      <BackgroundsDemo />
      <VocabTable rows={tables["backgrounds"]} />
    </>
  ),
};
