import type { Meta, StoryObj } from "@storybook/react";
import { ChevronDemo } from "./ChevronDemo";

const meta = {
  title: "shortcuts/chevron",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Chevron: Story = {
  name: "chevron",
  render: () => <ChevronDemo />,
};
