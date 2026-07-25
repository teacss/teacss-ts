import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesDemo } from "./ArticlesDemo";

const meta = {
  title: "articles/overview",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Articles: Story = {
  name: "articles",
  render: () => <ArticlesDemo />,
};
