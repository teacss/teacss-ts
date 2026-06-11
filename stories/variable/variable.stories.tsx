import type { Meta, StoryObj } from "@storybook/react";
import { VariableDemo } from "./VariableDemo";

const meta = {
  title: "rules/variable/variable",
  component: VariableDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof VariableDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
