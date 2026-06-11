import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { SvgDemo } from "./SvgDemo";

const meta = {
  title: "rules/svg",
  component: SvgDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SvgDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Svg: Story = {
  name: "svg",
  render: () => (
    <>
      <SvgDemo />
      <VocabTable rows={tables["svg"]} />
    </>
  ),
};
