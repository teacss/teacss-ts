import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/bases",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variable: Story = { name: "variable", render: propRender("bases", "variable") };
export const Reset: Story = { name: "reset", render: propRender("bases", "reset") };
