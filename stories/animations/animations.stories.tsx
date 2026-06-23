import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { AnimationsDemo } from "./AnimationsDemo";

const meta = {
  title: "rules/animations",
  component: AnimationsDemo,
} satisfies Meta<typeof AnimationsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(AnimationsDemo) };
export const Animation: Story = { name: "animation", render: propRender("animations", "animation") };
export const AnimationTimingFunction: Story = { name: "animation-timing-function", render: propRender("animations", "animation-timing-function") };
export const AnimationDirection: Story = { name: "animation-direction", render: propRender("animations", "animation-direction") };
export const AnimationFillMode: Story = { name: "animation-fill-mode", render: propRender("animations", "animation-fill-mode") };
export const AnimationPlayState: Story = { name: "animation-play-state", render: propRender("animations", "animation-play-state") };
export const AnimationIterationCount: Story = { name: "animation-iteration-count", render: propRender("animations", "animation-iteration-count") };
export const AnimationComposition: Story = { name: "animation-composition", render: propRender("animations", "animation-composition") };
export const AnimationDelay: Story = { name: "animation-delay", render: propRender("animations", "animation-delay") };
export const AnimationDuration: Story = { name: "animation-duration", render: propRender("animations", "animation-duration") };
export const AnimationTimeline: Story = { name: "animation-timeline", render: propRender("animations", "animation-timeline") };
export const AnimationRange: Story = { name: "animation-range", render: propRender("animations", "animation-range") };
export const AnimationRangeStart: Story = { name: "animation-range-start", render: propRender("animations", "animation-range-start") };
export const AnimationRangeEnd: Story = { name: "animation-range-end", render: propRender("animations", "animation-range-end") };
