import type { Meta, StoryObj } from "@storybook/react";
import { Using } from "./Using";

// Top-level "using" group: a getting-started guide — install, configure, use.
const meta = {
  title: "using",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GettingStarted: Story = { name: "getting-started", render: () => <Using /> };
