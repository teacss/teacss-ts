import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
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
  ScrollTargetGroupDemo,
  ScrollTimelineAxisDemo,
  ScrollTimelineNameDemo,
  TimelineScopeDemo,
  ViewTimelineAxisDemo,
  ViewTimelineInsetDemo,
  ViewTimelineNameDemo,
} from "./ScrollingDemo";

const meta = {
  title: "standard/scrolling",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("scrolling");

export const ScrollBehavior: Story = story("scroll-behavior", ScrollBehaviorDemo);
export const OverscrollBehavior: Story = story("overscroll-behavior", OverscrollBehaviorDemo);
export const ScrollMargin: Story = story("scroll-margin", ScrollMarginDemo);
export const ScrollPadding: Story = story("scroll-padding", ScrollPaddingDemo);
export const ScrollSnapType: Story = story("scroll-snap-type", ScrollSnapTypeDemo);
export const ScrollSnapAlign: Story = story("scroll-snap-align", ScrollSnapAlignDemo);
export const ScrollSnapStop: Story = story("scroll-snap-stop", ScrollSnapStopDemo);
export const ScrollMarkerGroup: Story = story("scroll-marker-group", ScrollMarkerGroupDemo);
export const ScrollTargetGroup: Story = story("scroll-target-group", ScrollTargetGroupDemo);
export const ScrollInitialTarget: Story = story("scroll-initial-target", ScrollInitialTargetDemo);
export const ScrollTimelineName: Story = story("scroll-timeline-name", ScrollTimelineNameDemo);
export const ScrollTimelineAxis: Story = story("scroll-timeline-axis", ScrollTimelineAxisDemo);
export const ViewTimelineName: Story = story("view-timeline-name", ViewTimelineNameDemo);
export const ViewTimelineAxis: Story = story("view-timeline-axis", ViewTimelineAxisDemo);
export const ViewTimelineInset: Story = story("view-timeline-inset", ViewTimelineInsetDemo);
export const TimelineScope: Story = story("timeline-scope", TimelineScopeDemo);
