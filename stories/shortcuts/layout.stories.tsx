import type { Meta, StoryObj } from "@storybook/react";
import { LayoutDemo } from "./LayoutDemo";

const meta = {
  title: "standard/shortcuts/layout",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Layout: Story = {
  name: "layout",
  render: () => <LayoutDemo />,
};
