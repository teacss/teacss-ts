import type { Meta, StoryObj } from "@storybook/react";
import { BordersDemo } from "./BordersDemo";

const meta = {
  title: "rules/borders/borders",
  component: BordersDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BordersDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
