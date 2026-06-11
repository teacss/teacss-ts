import type { Meta, StoryObj } from "@storybook/react";
import { AnimationsDemo } from "./AnimationsDemo";

const meta = {
  title: "rules/animations/animations",
  component: AnimationsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof AnimationsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
