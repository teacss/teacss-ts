import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "concepts/variable",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variable: Story = { name: "variable", render: propRender("variable", "variable", VariableDemo) };
