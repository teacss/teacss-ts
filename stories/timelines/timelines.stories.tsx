import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/timelines",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollTimeline: Story = { name: "scroll-timeline", render: propRender("timelines", "scroll-timeline") };
export const ScrollTimelineName: Story = { name: "scroll-timeline-name", render: propRender("timelines", "scroll-timeline-name") };
export const ScrollTimelineAxis: Story = { name: "scroll-timeline-axis", render: propRender("timelines", "scroll-timeline-axis") };
export const ViewTimeline: Story = { name: "view-timeline", render: propRender("timelines", "view-timeline") };
export const ViewTimelineName: Story = { name: "view-timeline-name", render: propRender("timelines", "view-timeline-name") };
export const ViewTimelineAxis: Story = { name: "view-timeline-axis", render: propRender("timelines", "view-timeline-axis") };
export const ViewTimelineInset: Story = { name: "view-timeline-inset", render: propRender("timelines", "view-timeline-inset") };
export const TimelineScope: Story = { name: "timeline-scope", render: propRender("timelines", "timeline-scope") };
