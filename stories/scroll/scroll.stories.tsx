import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { ScrollDemo } from "./ScrollDemo";

const meta = {
  title: "rules/scroll",
  component: ScrollDemo,
} satisfies Meta<typeof ScrollDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(ScrollDemo) };
export const ScrollBehavior: Story = { name: "scroll-behavior", render: propRender("scroll", "scroll-behavior") };
export const OverscrollBehavior: Story = { name: "overscroll-behavior", render: propRender("scroll", "overscroll-behavior") };
export const ScrollSnapType: Story = { name: "scroll-snap-type", render: propRender("scroll", "scroll-snap-type") };
export const ScrollSnapAlign: Story = { name: "scroll-snap-align", render: propRender("scroll", "scroll-snap-align") };
export const ScrollSnapStop: Story = { name: "scroll-snap-stop", render: propRender("scroll", "scroll-snap-stop") };
export const ScrollTimelineAxis: Story = { name: "scroll-timeline-axis", render: propRender("scroll", "scroll-timeline-axis") };
export const ViewTimelineAxis: Story = { name: "view-timeline-axis", render: propRender("scroll", "view-timeline-axis") };
export const ScrollbarWidth: Story = { name: "scrollbar-width", render: propRender("scroll", "scrollbar-width") };
export const ScrollMargin: Story = { name: "scroll-margin", render: propRender("scroll", "scroll-margin") };
export const ScrollPadding: Story = { name: "scroll-padding", render: propRender("scroll", "scroll-padding") };
export const ScrollbarColor: Story = { name: "scrollbar-color", render: propRender("scroll", "scrollbar-color") };
export const ScrollbarGutter: Story = { name: "scrollbar-gutter", render: propRender("scroll", "scrollbar-gutter") };
export const ScrollTimelineName: Story = { name: "scroll-timeline-name", render: propRender("scroll", "scroll-timeline-name") };
export const ScrollTimeline: Story = { name: "scroll-timeline", render: propRender("scroll", "scroll-timeline") };
export const ViewTimelineName: Story = { name: "view-timeline-name", render: propRender("scroll", "view-timeline-name") };
export const ViewTimeline: Story = { name: "view-timeline", render: propRender("scroll", "view-timeline") };
export const ViewTimelineInset: Story = { name: "view-timeline-inset", render: propRender("scroll", "view-timeline-inset") };
