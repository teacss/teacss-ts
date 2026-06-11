import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { TypographyDemo } from "./TypographyDemo";

const meta = {
  title: "rules/typography",
  component: TypographyDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TypographyDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Typography: Story = {
  name: "typography",
  render: () => (
    <>
      <TypographyDemo />
      <VocabTable rows={tables["typography"]} />
    </>
  ),
};
