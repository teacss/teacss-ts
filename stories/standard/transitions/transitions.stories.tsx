import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ViewTransitionNameDemo } from "../graphics/RenderingDemo";
import { TransitionBehaviorDemo, TransitionDelayDemo, TransitionDemo, TransitionDurationDemo, TransitionPropertyDemo, TransitionTimingFunctionDemo, ViewTransitionClassDemo, ViewTransitionGroupDemo, ViewTransitionScopeDemo } from "./TransitionsDemo";

const meta = {
  title: "standard/transitions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("transitions");

export const Transition: Story = story("transition", TransitionDemo);
export const TransitionProperty: Story = story("transition-property", TransitionPropertyDemo);
export const TransitionDuration: Story = story("transition-duration", TransitionDurationDemo);
export const TransitionTimingFunction: Story = story("transition-timing-function", TransitionTimingFunctionDemo);
export const TransitionDelay: Story = story("transition-delay", TransitionDelayDemo);
export const TransitionBehavior: Story = story("transition-behavior", TransitionBehaviorDemo);
export const ViewTransitionName: Story = story("view-transition-name", ViewTransitionNameDemo);
export const ViewTransitionClass: Story = story("view-transition-class", ViewTransitionClassDemo);
export const ViewTransitionGroup: Story = story("view-transition-group", ViewTransitionGroupDemo);
export const ViewTransitionScope: Story = story("view-transition-scope", ViewTransitionScopeDemo);
