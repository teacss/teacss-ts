import type { Meta, StoryObj } from "@storybook/react";
import { SkeletonDemo } from "./SkeletonDemo";

const meta = {
  title: "standard/shortcuts/skeleton",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Skeleton: Story = {
  name: "skeleton",
  render: () => <SkeletonDemo />,
};
