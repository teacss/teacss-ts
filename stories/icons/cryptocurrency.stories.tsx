import type { Meta, StoryObj } from "@storybook/react";
import type { LearningArgs } from "@teacss/storybooks/learning";
import { CryptocurrencyDemo } from "./CryptocurrencyDemo";
import { iconStoryParameters } from "./iconLearning";

const meta = {
  title: "icons/crypto",
} satisfies Meta;

export default meta;
type Story = StoryObj<LearningArgs>;

export const Cryptocurrency: Story = {
  name: "crypto",
  ...iconStoryParameters("crypto"),
  render: (args) => <CryptocurrencyDemo args={args} />,
};
