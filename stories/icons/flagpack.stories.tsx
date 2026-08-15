import type { Meta, StoryObj } from "@storybook/react";
import { FlagpackDemo } from "./FlagpackDemo";

const meta = {
  title: "icons/flagpack",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Flagpack: Story = {
  name: "flagpack",
  render: () => <FlagpackDemo />,
};
