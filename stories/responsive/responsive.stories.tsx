import type { Meta, StoryObj } from "@storybook/react";
import { ResponsiveDemo } from "./ResponsiveDemo";

// Standalone guide (under concepts/): how to do responsive design with the @ axis.
const meta = {
  title: "concepts/responsive",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Responsive: Story = { name: "responsive", render: () => <ResponsiveDemo /> };
