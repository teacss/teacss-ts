import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";

const meta = {
  title: "standard/animations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("animations");

export const Animation: Story = story("animation", AnimationDemo);
export const AnimationName: Story = story("animation-name", AnimationNameDemo);
export const AnimationDuration: Story = story("animation-duration", AnimationDurationDemo);
export const AnimationTimingFunction: Story = story("animation-timing-function", AnimationTimingFunctionDemo);
export const AnimationDelay: Story = story("animation-delay", AnimationDelayDemo);
export const AnimationIterationCount: Story = story("animation-iteration-count", AnimationIterationCountDemo);
export const AnimationDirection: Story = story("animation-direction", AnimationDirectionDemo);
export const AnimationFillMode: Story = story("animation-fill-mode", AnimationFillModeDemo);
export const AnimationPlayState: Story = story("animation-play-state", AnimationPlayStateDemo);
export const AnimationComposition: Story = story("animation-composition", AnimationCompositionDemo);
export const AnimationTimeline: Story = story("animation-timeline", AnimationTimelineDemo);
export const AnimationRangeStart: Story = story("animation-range-start", AnimationRangeStartDemo);
export const AnimationRangeEnd: Story = story("animation-range-end", AnimationRangeEndDemo);
