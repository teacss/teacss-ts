import type { Meta, StoryObj } from "@storybook/react";
import { VocabTable } from "../_vocab/VocabTable";
import tables from "../_vocab/tables.generated.json";
import { BackgroundGradientsDemo } from "./BackgroundGradientsDemo";

const meta = {
  title: "rules/background-gradients",
  component: BackgroundGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackgroundGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const BackgroundGradients: Story = {
  name: "background-gradients",
  render: () => (
    <>
      <BackgroundGradientsDemo />
      <VocabTable rows={tables["background-gradients"]} />
    </>
  ),
};
