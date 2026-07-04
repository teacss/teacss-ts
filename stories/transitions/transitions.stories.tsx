import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ViewTransitionNameDemo } from "../rendering/RenderingDemo";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo, ViewTransitionClassDemo, ViewTransitionGroupDemo, ViewTransitionScopeDemo } from "./TransitionsDemo";

const meta = {
  title: "standard/transitions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Transition: Story = { name: "transition", render: propRender("transitions", "transition", TransitionDemo) };
export const TransitionProperty: Story = { name: "transition-property", render: propRender("transitions", "transition-property", TransitionPropertyDemo) };
export const TransitionDuration: Story = { name: "transition-duration", render: propRender("transitions", "transition-duration", TransitionDurationDemo) };
export const TransitionTimingFunction: Story = { name: "transition-timing-function", render: propRender("transitions", "transition-timing-function", TransitionTimingFunctionDemo) };
export const TransitionDelay: Story = { name: "transition-delay", render: propRender("transitions", "transition-delay", TransitionDelayDemo) };
export const TransitionBehavior: Story = { name: "transition-behavior", render: propRender("transitions", "transition-behavior", TransitionBehaviorDemo) };
export const ViewTransitionName: Story = { name: "view-transition-name", render: propRender("transitions", "view-transition-name", ViewTransitionNameDemo) };
export const ViewTransitionClass: Story = { name: "view-transition-class", render: propRender("transitions", "view-transition-class", ViewTransitionClassDemo) };
export const ViewTransitionGroup: Story = { name: "view-transition-group", render: propRender("transitions", "view-transition-group", ViewTransitionGroupDemo) };
export const ViewTransitionScope: Story = { name: "view-transition-scope", render: propRender("transitions", "view-transition-scope", ViewTransitionScopeDemo) };
