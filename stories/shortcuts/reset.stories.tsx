import type { Meta, StoryObj } from "@storybook/react";
import { ResetDemo } from "./ResetDemo";

const meta = {
  title: "standard/shortcuts/reset",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reset: Story = {
  name: "reset",
  render: () => <ResetDemo />,
};
