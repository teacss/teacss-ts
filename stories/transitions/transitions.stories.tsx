import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ViewTransitionNameDemo } from "../graphics/RenderingDemo";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo, ViewTransitionClassDemo, ViewTransitionGroupDemo, ViewTransitionScopeDemo } from "./TransitionsDemo";

const meta = {
  title: "standard/transitions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Transition: Story = standardStory("transitions", "transition", TransitionDemo);
export const TransitionProperty: Story = standardStory("transitions", "transition-property", TransitionPropertyDemo);
export const TransitionDuration: Story = standardStory("transitions", "transition-duration", TransitionDurationDemo);
export const TransitionTimingFunction: Story = standardStory("transitions", "transition-timing-function", TransitionTimingFunctionDemo);
export const TransitionDelay: Story = standardStory("transitions", "transition-delay", TransitionDelayDemo);
export const TransitionBehavior: Story = standardStory("transitions", "transition-behavior", TransitionBehaviorDemo);
export const ViewTransitionName: Story = standardStory("transitions", "view-transition-name", ViewTransitionNameDemo);
export const ViewTransitionClass: Story = standardStory("transitions", "view-transition-class", ViewTransitionClassDemo);
export const ViewTransitionGroup: Story = standardStory("transitions", "view-transition-group", ViewTransitionGroupDemo);
export const ViewTransitionScope: Story = standardStory("transitions", "view-transition-scope", ViewTransitionScopeDemo);
