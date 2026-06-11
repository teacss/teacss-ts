import type { Meta, StoryObj } from "@storybook/react";
import { vocabRender } from "../_vocab/vocabRender";
import { TransitionsDemo } from "./TransitionsDemo";

const meta = {
  title: "rules/transitions",
  component: TransitionsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransitionsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Transitions: Story = { name: "transitions", render: vocabRender("transitions", TransitionsDemo) };
