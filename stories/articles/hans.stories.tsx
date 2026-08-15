import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const meta = {
  title: "articles/hans",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hans: Story = {
  name: "hans",
  render: () => <ArticlesChineseDemo variant="hans" />,
};
