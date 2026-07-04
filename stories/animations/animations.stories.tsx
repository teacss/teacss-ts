import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { AnimationRangeDemo, AnimationRangeEndDemo, AnimationRangeStartDemo, AnimationTimelineDemo, KeyframesDemo } from "./AnimationAuthoredDemo";
import { AnimationCompositionDemo, AnimationDelayDemo, AnimationDemo, AnimationDirectionDemo, AnimationDurationDemo, AnimationFillModeDemo, AnimationIterationCountDemo, AnimationNameDemo, AnimationPlayStateDemo, AnimationTimingFunctionDemo } from "./AnimationsDemo";

const meta = {
  title: "standard/animations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Animation: Story = { name: "animation", render: propRender("animations", "animation", AnimationDemo) };
export const Keyframes: Story = { name: "keyframes", render: propRender("animations", "keyframes", KeyframesDemo) };
export const AnimationName: Story = { name: "animation-name", render: propRender("animations", "animation-name", AnimationNameDemo) };
export const AnimationDuration: Story = { name: "animation-duration", render: propRender("animations", "animation-duration", AnimationDurationDemo) };
export const AnimationTimingFunction: Story = { name: "animation-timing-function", render: propRender("animations", "animation-timing-function", AnimationTimingFunctionDemo) };
export const AnimationDelay: Story = { name: "animation-delay", render: propRender("animations", "animation-delay", AnimationDelayDemo) };
export const AnimationIterationCount: Story = { name: "animation-iteration-count", render: propRender("animations", "animation-iteration-count", AnimationIterationCountDemo) };
export const AnimationDirection: Story = { name: "animation-direction", render: propRender("animations", "animation-direction", AnimationDirectionDemo) };
export const AnimationFillMode: Story = { name: "animation-fill-mode", render: propRender("animations", "animation-fill-mode", AnimationFillModeDemo) };
export const AnimationPlayState: Story = { name: "animation-play-state", render: propRender("animations", "animation-play-state", AnimationPlayStateDemo) };
export const AnimationComposition: Story = { name: "animation-composition", render: propRender("animations", "animation-composition", AnimationCompositionDemo) };
export const AnimationTimeline: Story = { name: "animation-timeline", render: propRender("animations", "animation-timeline", AnimationTimelineDemo) };
export const AnimationRange: Story = { name: "animation-range", render: propRender("animations", "animation-range", AnimationRangeDemo) };
export const AnimationRangeStart: Story = { name: "animation-range-start", render: propRender("animations", "animation-range-start", AnimationRangeStartDemo) };
export const AnimationRangeEnd: Story = { name: "animation-range-end", render: propRender("animations", "animation-range-end", AnimationRangeEndDemo) };
