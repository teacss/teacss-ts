import type { Meta, StoryObj } from "@storybook/react";
import { LayoutsDemo } from "./LayoutsDemo";

const meta = {
  title: "rules/layouts/layouts",
  component: LayoutsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof LayoutsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
