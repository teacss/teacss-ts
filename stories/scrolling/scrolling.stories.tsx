import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/scrolling",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const OverscrollBehavior: Story = { name: "overscroll-behavior", render: propRender("scrolling", "overscroll-behavior") };
export const ScrollBehavior: Story = { name: "scroll-behavior", render: propRender("scrolling", "scroll-behavior") };
export const ScrollMargin: Story = { name: "scroll-margin", render: propRender("scrolling", "scroll-margin") };
export const ScrollPadding: Story = { name: "scroll-padding", render: propRender("scrolling", "scroll-padding") };
export const ScrollSnapType: Story = { name: "scroll-snap-type", render: propRender("scrolling", "scroll-snap-type") };
export const ScrollSnapAlign: Story = { name: "scroll-snap-align", render: propRender("scrolling", "scroll-snap-align") };
export const ScrollSnapStop: Story = { name: "scroll-snap-stop", render: propRender("scrolling", "scroll-snap-stop") };
export const ScrollMarkerGroup: Story = { name: "scroll-marker-group", render: propRender("scrolling", "scroll-marker-group") };
export const ScrollTargetGroup: Story = { name: "scroll-target-group", render: propRender("scrolling", "scroll-target-group") };
export const ScrollStartTarget: Story = { name: "scroll-start-target", render: propRender("scrolling", "scroll-start-target") };
export const ScrollInitialTarget: Story = { name: "scroll-initial-target", render: propRender("scrolling", "scroll-initial-target") };
