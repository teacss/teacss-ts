import type { Meta, StoryObj } from "@storybook/react";
import { CarbonDemo } from "./CarbonDemo";

const meta = {
  title: "icons/carbon",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Carbon: Story = {
  name: "carbon",
  render: () => <CarbonDemo />,
};
