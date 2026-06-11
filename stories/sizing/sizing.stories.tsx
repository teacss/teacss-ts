import type { Meta, StoryObj } from "@storybook/react";
import { SizingDemo } from "./SizingDemo";

const meta = {
  title: "rules/sizing/sizing",
  component: SizingDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SizingDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
