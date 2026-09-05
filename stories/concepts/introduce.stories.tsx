import type { Meta, StoryObj } from "@storybook/react";
import { Introduce } from "./Introduce";

const meta = {
  title: "concepts/introduce",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const IntroduceStory: Story = { name: "introduce", render: () => <Introduce /> };
