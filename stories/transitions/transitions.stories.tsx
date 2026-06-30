import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo } from "./TransitionsDemo";

const meta = {
  title: "standard rules/transitions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Transition: Story = { name: "transition", render: propRender("transitions", "transition", TransitionDemo) };
export const TransitionProperty: Story = { name: "transition-property", render: propRender("transitions", "transition-property", TransitionPropertyDemo) };
export const TransitionBehavior: Story = { name: "transition-behavior", render: propRender("transitions", "transition-behavior", TransitionBehaviorDemo) };
export const TransitionTimingFunction: Story = { name: "transition-timing-function", render: propRender("transitions", "transition-timing-function", TransitionTimingFunctionDemo) };
export const TransitionDuration: Story = { name: "transition-duration", render: propRender("transitions", "transition-duration", TransitionDurationDemo) };
export const TransitionDelay: Story = { name: "transition-delay", render: propRender("transitions", "transition-delay", TransitionDelayDemo) };
