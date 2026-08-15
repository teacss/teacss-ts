import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesVerticalDemo } from "./ArticlesVerticalDemo";

const meta = {
  title: "articles/zh-vertical",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ZhVertical: Story = {
  name: "zh-vertical",
  render: () => <ArticlesVerticalDemo />,
};
