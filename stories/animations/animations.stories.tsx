import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { AnimationRangeDemo, AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo, KeyframesDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";

const meta = {
  title: "standard/animations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Animation: Story = standardStory("animations", "animation", AnimationDemo);
export const Keyframes: Story = standardStory("animations", "keyframes", KeyframesDemo);
export const AnimationName: Story = standardStory("animations", "animation-name", AnimationNameDemo);
export const AnimationDuration: Story = standardStory("animations", "animation-duration", AnimationDurationDemo);
export const AnimationTimingFunction: Story = standardStory("animations", "animation-timing-function", AnimationTimingFunctionDemo);
export const AnimationDelay: Story = standardStory("animations", "animation-delay", AnimationDelayDemo);
export const AnimationIterationCount: Story = standardStory("animations", "animation-iteration-count", AnimationIterationCountDemo);
export const AnimationDirection: Story = standardStory("animations", "animation-direction", AnimationDirectionDemo);
export const AnimationFillMode: Story = standardStory("animations", "animation-fill-mode", AnimationFillModeDemo);
export const AnimationPlayState: Story = standardStory("animations", "animation-play-state", AnimationPlayStateDemo);
export const AnimationComposition: Story = standardStory("animations", "animation-composition", AnimationCompositionDemo);
export const AnimationTimeline: Story = standardStory("animations", "animation-timeline", AnimationTimelineDemo);
export const AnimationRange: Story = standardStory("animations", "animation-range", AnimationRangeDemo);
export const AnimationRangeStart: Story = standardStory("animations", "animation-range-start", AnimationRangeStartDemo);
export const AnimationRangeEnd: Story = standardStory("animations", "animation-range-end", AnimationRangeEndDemo);
