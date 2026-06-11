import type { Meta, StoryObj } from "@storybook/react";
import { ScrollDemo } from "./ScrollDemo";

const meta = {
  title: "rules/scroll/scroll",
  component: ScrollDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ScrollDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Basic: Story = {};
