import type { Meta, StoryObj } from "@storybook/react";
import { CryptocurrencyDemo } from "./CryptocurrencyDemo";

const meta = {
  title: "icons/crypto",
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const Cryptocurrency: Story = {
  name: "crypto",
  parameters: { teacssLearning: { controls: false, code: false, interactions: false }, controls: { disable: true }, docs: { codePanel: false } },
  render: () => <CryptocurrencyDemo />,
};
