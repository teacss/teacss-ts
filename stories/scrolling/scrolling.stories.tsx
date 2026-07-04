import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import {
  OverscrollBehaviorDemo,
  ScrollBehaviorDemo,
  ScrollInitialTargetDemo,
  ScrollMarginDemo,
  ScrollMarkerGroupDemo,
  ScrollPaddingDemo,
  ScrollSnapAlignDemo,
  ScrollSnapStopDemo,
  ScrollSnapTypeDemo,
  ScrollStartTargetDemo,
  ScrollTargetGroupDemo,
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

export const ScrollBehavior: Story = standardStory("scrolling", "scroll-behavior", ScrollBehaviorDemo);
export const OverscrollBehavior: Story = standardStory("scrolling", "overscroll-behavior", OverscrollBehaviorDemo);
export const ScrollMargin: Story = standardStory("scrolling", "scroll-margin", ScrollMarginDemo);
export const ScrollPadding: Story = standardStory("scrolling", "scroll-padding", ScrollPaddingDemo);
export const ScrollSnapType: Story = standardStory("scrolling", "scroll-snap-type", ScrollSnapTypeDemo);
export const ScrollSnapAlign: Story = standardStory("scrolling", "scroll-snap-align", ScrollSnapAlignDemo);
export const ScrollSnapStop: Story = standardStory("scrolling", "scroll-snap-stop", ScrollSnapStopDemo);
export const ScrollMarkerGroup: Story = standardStory("scrolling", "scroll-marker-group", ScrollMarkerGroupDemo);
export const ScrollTargetGroup: Story = standardStory("scrolling", "scroll-target-group", ScrollTargetGroupDemo);
export const ScrollStartTarget: Story = standardStory("scrolling", "scroll-start-target", ScrollStartTargetDemo);
export const ScrollInitialTarget: Story = standardStory("scrolling", "scroll-initial-target", ScrollInitialTargetDemo);
export const ScrollTimeline: Story = standardStory("scrolling", "scroll-timeline", ScrollTimelineDemo);
export const ScrollTimelineName: Story = standardStory("scrolling", "scroll-timeline-name", ScrollTimelineNameDemo);
export const ScrollTimelineAxis: Story = standardStory("scrolling", "scroll-timeline-axis", ScrollTimelineAxisDemo);
export const ViewTimeline: Story = standardStory("scrolling", "view-timeline", ViewTimelineDemo);
export const ViewTimelineName: Story = standardStory("scrolling", "view-timeline-name", ViewTimelineNameDemo);
export const ViewTimelineAxis: Story = standardStory("scrolling", "view-timeline-axis", ViewTimelineAxisDemo);
export const ViewTimelineInset: Story = standardStory("scrolling", "view-timeline-inset", ViewTimelineInsetDemo);
export const TimelineScope: Story = standardStory("scrolling", "timeline-scope", TimelineScopeDemo);
