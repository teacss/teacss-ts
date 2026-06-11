import type { Meta, StoryObj } from "@storybook/react";
import { FontsDemo } from "./FontsDemo";

const meta = {
  title: "rules/fonts/fonts",
  component: FontsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof FontsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
