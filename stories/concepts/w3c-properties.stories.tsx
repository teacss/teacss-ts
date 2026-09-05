import type { Meta, StoryObj } from "@storybook/react";
import { W3cProperties } from "./W3cProperties";

const meta = {
  title: "concepts/coverage",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Coverage: Story = { name: "coverage", render: () => <W3cProperties /> };
