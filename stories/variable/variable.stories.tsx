import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "rules/variable",
  component: VariableDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof VariableDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(VariableDemo) };
export const Variable: Story = { name: "variable", render: propRender("variable", "variable") };
