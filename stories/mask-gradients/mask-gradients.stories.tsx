import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { MaskGradientsDemo } from "./MaskGradientsDemo";

const meta = {
  title: "rules/mask-gradients",
  component: MaskGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MaskGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MaskGradients: Story = {
  name: "mask-gradients",
  render: () => (
    <>
      <MaskGradientsDemo />
      <VocabTable rows={tables["mask-gradients"]} />
    </>
  ),
};
