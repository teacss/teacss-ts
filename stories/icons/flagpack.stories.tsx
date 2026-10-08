import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { FlagpackDemo } from "./FlagpackDemo";
import { iconStoryParameters } from "./iconLearning";

const meta = {
  title: "icons/flagpack",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Flagpack: Story = {
  name: "flagpack",
  ...iconStoryParameters("flagpack"),
  render: (args) => <FlagpackDemo args={args} />,
};
