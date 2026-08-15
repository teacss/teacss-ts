import type { Meta, StoryObj } from "@storybook/react";
import { ArticlesChineseDemo } from "./ArticlesChineseDemo";

const meta = {
  title: "articles/hant",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Hant: Story = {
  name: "hant",
  render: () => <ArticlesChineseDemo variant="hant" />,
};
