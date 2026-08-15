import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesDemo } from "./ArticlesDemo";

const meta = {
  title: "articles/base",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Base: Story = {
  name: "base",
  render: () => <ArticlesDemo />,
};
