import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ScrollTimelineAxisDemo, ScrollTimelineDemo, ScrollTimelineNameDemo, TimelineScopeDemo, ViewTimelineAxisDemo, ViewTimelineDemo, ViewTimelineInsetDemo, ViewTimelineNameDemo } from "../scrolling/ScrollingDemo";

const meta = {
  title: "standard/timelines",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollTimeline: Story = { name: "scroll-timeline", render: propRender("timelines", "scroll-timeline", ScrollTimelineDemo) };
export const ScrollTimelineName: Story = { name: "scroll-timeline-name", render: propRender("timelines", "scroll-timeline-name", ScrollTimelineNameDemo) };
export const ScrollTimelineAxis: Story = { name: "scroll-timeline-axis", render: propRender("timelines", "scroll-timeline-axis", ScrollTimelineAxisDemo) };
export const ViewTimeline: Story = { name: "view-timeline", render: propRender("timelines", "view-timeline", ViewTimelineDemo) };
export const ViewTimelineName: Story = { name: "view-timeline-name", render: propRender("timelines", "view-timeline-name", ViewTimelineNameDemo) };
export const ViewTimelineAxis: Story = { name: "view-timeline-axis", render: propRender("timelines", "view-timeline-axis", ViewTimelineAxisDemo) };
export const ViewTimelineInset: Story = { name: "view-timeline-inset", render: propRender("timelines", "view-timeline-inset", ViewTimelineInsetDemo) };
export const TimelineScope: Story = { name: "timeline-scope", render: propRender("timelines", "timeline-scope", TimelineScopeDemo) };
