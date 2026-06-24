import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  OverscrollBehaviorDemo,
  ScrollBehaviorDemo,
  ScrollbarColorDemo,
  ScrollbarGutterDemo,
  ScrollbarWidthDemo,
  ScrollMarginDemo,
  ScrollPaddingDemo,
  ScrollSnapAlignDemo,
  ScrollSnapStopDemo,
  ScrollSnapTypeDemo,
  ScrollTimelineAxisDemo,
  ScrollTimelineDemo,
  ScrollTimelineNameDemo,
  ViewTimelineAxisDemo,
  ViewTimelineDemo,
  ViewTimelineInsetDemo,
  ViewTimelineNameDemo,
} from "./ScrollDemo";

const meta = {
  title: "rules/scroll",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollbarWidth: Story = { name: "scrollbar-width", render: propRender("scroll", "scrollbar-width", ScrollbarWidthDemo) };
export const ScrollbarColor: Story = { name: "scrollbar-color", render: propRender("scroll", "scrollbar-color", ScrollbarColorDemo) };
export const ScrollbarGutter: Story = { name: "scrollbar-gutter", render: propRender("scroll", "scrollbar-gutter", ScrollbarGutterDemo) };

export const OverscrollBehavior: Story = { name: "overscroll-behavior", render: propRender("scroll", "overscroll-behavior", OverscrollBehaviorDemo) };

export const ScrollBehavior: Story = { name: "scroll-behavior", render: propRender("scroll", "scroll-behavior", ScrollBehaviorDemo) };
export const ScrollMargin: Story = { name: "scroll-margin", render: propRender("scroll", "scroll-margin", ScrollMarginDemo) };
export const ScrollPadding: Story = { name: "scroll-padding", render: propRender("scroll", "scroll-padding", ScrollPaddingDemo) };

export const ScrollSnapType: Story = { name: "scroll-snap-type", render: propRender("scroll", "scroll-snap-type", ScrollSnapTypeDemo) };
export const ScrollSnapAlign: Story = { name: "scroll-snap-align", render: propRender("scroll", "scroll-snap-align", ScrollSnapAlignDemo) };
export const ScrollSnapStop: Story = { name: "scroll-snap-stop", render: propRender("scroll", "scroll-snap-stop", ScrollSnapStopDemo) };

export const ScrollTimelineAxis: Story = { name: "scroll-timeline-axis", render: propRender("scroll", "scroll-timeline-axis", ScrollTimelineAxisDemo) };
export const ScrollTimelineName: Story = { name: "scroll-timeline-name", render: propRender("scroll", "scroll-timeline-name", ScrollTimelineNameDemo) };
export const ScrollTimeline: Story = { name: "scroll-timeline", render: propRender("scroll", "scroll-timeline", ScrollTimelineDemo) };

export const ViewTimelineAxis: Story = { name: "view-timeline-axis", render: propRender("scroll", "view-timeline-axis", ViewTimelineAxisDemo) };
export const ViewTimelineInset: Story = { name: "view-timeline-inset", render: propRender("scroll", "view-timeline-inset", ViewTimelineInsetDemo) };
export const ViewTimelineName: Story = { name: "view-timeline-name", render: propRender("scroll", "view-timeline-name", ViewTimelineNameDemo) };
export const ViewTimeline: Story = { name: "view-timeline", render: propRender("scroll", "view-timeline", ViewTimelineDemo) };
