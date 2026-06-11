import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { MaskGradientsDemo } from "./MaskGradientsDemo";

const meta = {
  title: "rules/mask-gradients",
  component: MaskGradientsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MaskGradientsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const MaskGradients: Story = { name: "mask-gradients", render: vocabRender("mask-gradients", MaskGradientsDemo) };
