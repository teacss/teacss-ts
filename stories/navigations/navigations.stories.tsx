import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ScreenReaderDemo } from "./A11yDemo";
import { NavDownDemo, NavLeftDemo, NavRightDemo, NavUpDemo, ReadingFlowDemo, ReadingOrderDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./NavigationsDemo";

const meta = {
  title: "standard/navigations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScreenReader: Story = standardStory("navigations", "screen-reader", ScreenReaderDemo);
export const ReadingFlow: Story = standardStory("navigations", "reading-flow", ReadingFlowDemo);
export const ReadingOrder: Story = standardStory("navigations", "reading-order", ReadingOrderDemo);
export const NavUp: Story = standardStory("navigations", "nav-up", NavUpDemo);
export const NavRight: Story = standardStory("navigations", "nav-right", NavRightDemo);
export const NavDown: Story = standardStory("navigations", "nav-down", NavDownDemo);
export const NavLeft: Story = standardStory("navigations", "nav-left", NavLeftDemo);
export const SpatialNavigationContain: Story = standardStory("navigations", "spatial-navigation-contain", SpatialNavigationContainDemo);
export const SpatialNavigationAction: Story = standardStory("navigations", "spatial-navigation-action", SpatialNavigationActionDemo);
export const SpatialNavigationFunction: Story = standardStory("navigations", "spatial-navigation-function", SpatialNavigationFunctionDemo);
