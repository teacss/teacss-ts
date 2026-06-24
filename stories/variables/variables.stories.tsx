import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "rules/variables",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Variable: Story = { name: "variable", render: propRender("variables", "variable", VariableDemo) };
