import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  OverscrollBehaviorDemo,
  ScrollBehaviorDemo,
  ScrollbarColorDemo,
  ScrollbarGutterDemo,
  ScrollbarThumbDemo,
  ScrollbarTrackDemo,
  ScrollbarWidthDemo,
  ScrollInitialTargetDemo,
  ScrollMarginDemo,
  ScrollPaddingDemo,
  ScrollSnapAlignDemo,
  ScrollSnapStopDemo,
  ScrollSnapTypeDemo,
  ScrollStartTargetDemo,
  ScrollTimelineAxisDemo,
  ScrollTimelineDemo,
  ScrollTimelineNameDemo,
  TimelineScopeDemo,
  ViewTimelineAxisDemo,
  ViewTimelineDemo,
  ViewTimelineInsetDemo,
  ViewTimelineNameDemo,
} from "./ScrollingDemo";

const meta = {
  title: "standard/scrolling",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollbarWidth: Story = { name: "scrollbar-width", render: () => <ScrollbarWidthDemo /> };
export const ScrollbarColor: Story = { name: "scrollbar-color", render: propRender("scrolling", "scrollbar-color", ScrollbarColorDemo) };
export const ScrollbarThumb: Story = { name: "scrollbar-thumb", render: propRender("scrolling", "scrollbar-thumb", ScrollbarThumbDemo) };
export const ScrollbarTrack: Story = { name: "scrollbar-track", render: propRender("scrolling", "scrollbar-track", ScrollbarTrackDemo) };
export const ScrollbarGutter: Story = { name: "scrollbar-gutter", render: propRender("scrolling", "scrollbar-gutter", ScrollbarGutterDemo) };

export const OverscrollBehavior: Story = { name: "overscroll-behavior", render: propRender("scrolling", "overscroll-behavior", OverscrollBehaviorDemo) };
export const ScrollMarkerGroup: Story = { name: "scroll-marker-group", render: propRender("scrolling", "scroll-marker-group") };
export const ScrollTargetGroup: Story = { name: "scroll-target-group", render: propRender("scrolling", "scroll-target-group") };

export const ScrollBehavior: Story = { name: "scroll-behavior", render: propRender("scrolling", "scroll-behavior", ScrollBehaviorDemo) };
export const ScrollMargin: Story = { name: "scroll-margin", render: propRender("scrolling", "scroll-margin", ScrollMarginDemo) };
export const ScrollPadding: Story = { name: "scroll-padding", render: propRender("scrolling", "scroll-padding", ScrollPaddingDemo) };

export const ScrollSnapType: Story = { name: "scroll-snap-type", render: propRender("scrolling", "scroll-snap-type", ScrollSnapTypeDemo) };
export const ScrollSnapAlign: Story = { name: "scroll-snap-align", render: propRender("scrolling", "scroll-snap-align", ScrollSnapAlignDemo) };
export const ScrollSnapStop: Story = { name: "scroll-snap-stop", render: propRender("scrolling", "scroll-snap-stop", ScrollSnapStopDemo) };
export const ScrollStartTarget: Story = { name: "scroll-start-target", render: propRender("scrolling", "scroll-start-target", ScrollStartTargetDemo) };
export const ScrollInitialTarget: Story = { name: "scroll-initial-target", render: propRender("scrolling", "scroll-initial-target", ScrollInitialTargetDemo) };

export const ScrollTimelineAxis: Story = { name: "scroll-timeline-axis", render: propRender("scrolling", "scroll-timeline-axis", ScrollTimelineAxisDemo) };
export const ScrollTimelineName: Story = { name: "scroll-timeline-name", render: propRender("scrolling", "scroll-timeline-name", ScrollTimelineNameDemo) };
export const TimelineScope: Story = { name: "timeline-scope", render: propRender("scrolling", "timeline-scope", TimelineScopeDemo) };
export const ScrollTimeline: Story = { name: "scroll-timeline", render: propRender("scrolling", "scroll-timeline", ScrollTimelineDemo) };

export const ViewTimelineAxis: Story = { name: "view-timeline-axis", render: propRender("scrolling", "view-timeline-axis", ViewTimelineAxisDemo) };
export const ViewTimelineInset: Story = { name: "view-timeline-inset", render: propRender("scrolling", "view-timeline-inset", ViewTimelineInsetDemo) };
export const ViewTimelineName: Story = { name: "view-timeline-name", render: propRender("scrolling", "view-timeline-name", ViewTimelineNameDemo) };
export const ViewTimeline: Story = { name: "view-timeline", render: propRender("scrolling", "view-timeline", ViewTimelineDemo) };
