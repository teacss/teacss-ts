import type { Meta, StoryObj } from "@storybook/react";
import { CryptocurrencyDemo } from "./CryptocurrencyDemo";

const meta = {
  title: "icons/crypto",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Cryptocurrency: Story = {
  name: "crypto",
  render: () => <CryptocurrencyDemo />,
};
