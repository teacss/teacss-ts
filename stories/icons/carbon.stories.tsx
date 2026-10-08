import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { CarbonDemo } from "./CarbonDemo";
import { iconStoryParameters } from "./iconLearning";

const meta = {
  title: "icons/carbon",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Carbon: Story = {
  name: "carbon",
  ...iconStoryParameters("carbon"),
  render: (args) => <CarbonDemo args={args} />,
};
