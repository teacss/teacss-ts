import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { TransitionsDemo } from "./TransitionsDemo";

const meta = {
  title: "rules/transitions",
  component: TransitionsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransitionsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(TransitionsDemo) };
export const Transition: Story = { name: "transition", render: propRender("transitions", "transition") };
export const TransitionProperty: Story = { name: "transition-property", render: propRender("transitions", "transition-property") };
export const TransitionBehavior: Story = { name: "transition-behavior", render: propRender("transitions", "transition-behavior") };
export const TransitionTimingFunction: Story = { name: "transition-timing-function", render: propRender("transitions", "transition-timing-function") };
export const TransitionDuration: Story = { name: "transition-duration", render: propRender("transitions", "transition-duration") };
export const TransitionDelay: Story = { name: "transition-delay", render: propRender("transitions", "transition-delay") };
