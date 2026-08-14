import type { Meta, StoryObj } from "@storybook/react";
import { ScreenReaderDemo } from "./ScreenReaderDemo";

const meta = {
  title: "shortcuts/screen-reader",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScreenReader: Story = {
  name: "screen-reader",
  render: () => <ScreenReaderDemo />,
};
