import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { VariableDemo } from "../variable/VariableDemo";

const meta = {
  title: "standard/bases",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variable: Story = { name: "variable", render: propRender("bases", "variable", VariableDemo) };
export const Reset: Story = { name: "reset", render: propRender("bases", "reset") };
