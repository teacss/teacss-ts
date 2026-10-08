import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { BrandsDemo } from "./BrandsDemo";
import { iconStoryParameters } from "./iconLearning";

const meta = {
  title: "icons/brands",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Brands: Story = {
  name: "brands",
  ...iconStoryParameters("brands"),
  render: (args) => <BrandsDemo args={args} />,
};
