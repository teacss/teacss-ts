import type { Meta, StoryObj } from "@storybook/react";
import { LucideDemo } from "./LucideDemo";

const meta = {
  title: "icons/lucide",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Lucide: Story = {
  name: "lucide",
  render: () => <LucideDemo />,
};
