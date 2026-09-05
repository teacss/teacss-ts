import type { Meta, StoryObj } from "@storybook/react";
import { Classes } from "./Classes";

const meta = {
  title: "concepts/classes",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClassesStory: Story = { name: "classes", render: () => <Classes /> };
