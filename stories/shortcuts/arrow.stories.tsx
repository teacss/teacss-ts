import type { Meta, StoryObj } from "@storybook/react";
import { ArrowDemo } from "./ArrowDemo";

const meta = {
  title: "shortcuts/arrow",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Arrow: Story = {
  name: "arrow",
  render: () => <ArrowDemo />,
};
