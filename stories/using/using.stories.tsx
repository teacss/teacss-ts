import type { Meta, StoryObj } from "@storybook/react";
import { Using } from "./Using";

// Using guide: install, configure, use.
const meta = {
  title: "using/installation",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Installation: Story = { name: "installation", render: () => <Using /> };
