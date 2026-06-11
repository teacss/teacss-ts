import type { Meta, StoryObj } from "@storybook/react";
import { TablesDemo } from "./TablesDemo";

const meta = {
  title: "rules/tables",
  component: TablesDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TablesDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Tables: Story = { name: "tables" };
