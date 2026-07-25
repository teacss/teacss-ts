import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesDemo } from "./ArticlesDemo";

const meta = {
  title: "articles/article",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Article: Story = {
  name: "article",
  render: () => <ArticlesDemo />,
};
