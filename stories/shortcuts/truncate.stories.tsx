import type { Meta, StoryObj } from "@storybook/react";
import { TruncateDemo } from "./TruncateDemo";

const meta = {
  title: "standard/shortcuts/truncate",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Truncate: Story = {
  name: "truncate",
  render: () => <TruncateDemo />,
};
