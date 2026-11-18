import type { Meta, StoryObj } from "@storybook/react";
import { LucideDemo } from "./LucideDemo";

const meta = {
  title: "icons/lucide",
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Lucide: Story = {
  name: "lucide",
  parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } },
  render: () => <LucideDemo />,
};
