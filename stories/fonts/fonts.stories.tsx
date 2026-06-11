import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { FontsDemo } from "./FontsDemo";

const meta = {
  title: "rules/fonts",
  component: FontsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FontsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Fonts: Story = {
  name: "fonts",
  render: () => (
    <>
      <FontsDemo />
      <VocabTable rows={tables["fonts"]} />
    </>
  ),
};
