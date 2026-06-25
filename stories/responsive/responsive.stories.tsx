import type { Meta, StoryObj } from "@storybook/react";
import { ResponsiveDemo } from "./ResponsiveDemo";

// Standalone guide (under bases/): how to do responsive design with the @ axis.
const meta = {
  title: "bases/responsive",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Responsive: Story = { name: "responsive", render: () => <ResponsiveDemo /> };
