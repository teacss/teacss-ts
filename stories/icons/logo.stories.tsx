import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { iconStoryParameters } from "./iconLearning";
import { LogoDemo } from "./LogoDemo";

const meta = {
  title: "icons/logo",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Logo: Story = {
  name: "logo",
  ...iconStoryParameters("logo"),
  render: (args) => <LogoDemo args={args} />,
};
