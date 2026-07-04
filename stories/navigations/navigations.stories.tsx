import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ScreenReaderDemo } from "../a11y/A11yDemo";
import { NavDownDemo, NavLeftDemo, NavRightDemo, NavUpDemo, ReadingFlowDemo, ReadingOrderDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./NavigationsDemo";

const meta = {
  title: "standard/navigations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScreenReader: Story = { name: "screen-reader", render: propRender("navigations", "screen-reader", ScreenReaderDemo) };
export const ReadingFlow: Story = { name: "reading-flow", render: propRender("navigations", "reading-flow", ReadingFlowDemo) };
export const ReadingOrder: Story = { name: "reading-order", render: propRender("navigations", "reading-order", ReadingOrderDemo) };
export const NavUp: Story = { name: "nav-up", render: propRender("navigations", "nav-up", NavUpDemo) };
export const NavRight: Story = { name: "nav-right", render: propRender("navigations", "nav-right", NavRightDemo) };
export const NavDown: Story = { name: "nav-down", render: propRender("navigations", "nav-down", NavDownDemo) };
export const NavLeft: Story = { name: "nav-left", render: propRender("navigations", "nav-left", NavLeftDemo) };
export const SpatialNavigationContain: Story = { name: "spatial-navigation-contain", render: propRender("navigations", "spatial-navigation-contain", SpatialNavigationContainDemo) };
export const SpatialNavigationAction: Story = { name: "spatial-navigation-action", render: propRender("navigations", "spatial-navigation-action", SpatialNavigationActionDemo) };
export const SpatialNavigationFunction: Story = { name: "spatial-navigation-function", render: propRender("navigations", "spatial-navigation-function", SpatialNavigationFunctionDemo) };
