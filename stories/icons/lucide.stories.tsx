import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { iconStoryParameters } from "./iconLearning";
import { LucideDemo } from "./LucideDemo";

const meta = {
  title: "icons/lucide",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Lucide: Story = {
  name: "lucide",
  ...iconStoryParameters("lucide"),
  render: (args) => <LucideDemo args={args} />,
};
