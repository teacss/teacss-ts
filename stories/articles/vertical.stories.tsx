import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const meta = {
  title: "articles/vertical",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  name: "vertical",
  render: () => <ArticlesChineseDemo variant="hant" vertical />,
};
