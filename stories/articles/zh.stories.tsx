import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const meta = {
  title: "articles/zh",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Zh: Story = {
  name: "zh",
  render: () => <ArticlesChineseDemo />,
};
