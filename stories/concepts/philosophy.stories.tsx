import type { Meta, StoryObj } from "@storybook/react";
import { Philosophy } from "./Philosophy";

const meta = {
  title: "concepts/philosophy",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const PhilosophyStory: Story = { name: "philosophy", render: () => <Philosophy /> };
