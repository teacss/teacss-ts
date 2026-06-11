import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "rules/variable",
  component: VariableDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof VariableDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Variable: Story = { name: "variable", render: vocabRender("variable", VariableDemo) };
