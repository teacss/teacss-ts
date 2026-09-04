import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { NavDownDemo, NavLeftDemo, NavRightDemo, NavUpDemo, ReadingFlowDemo, ReadingOrderDemo, SpatialNavigationActionDemo, SpatialNavigationContainDemo, SpatialNavigationFunctionDemo } from "./NavigationsDemo";

const meta = {
  title: "standard/navigations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("navigations");

export const ReadingFlow: Story = story("reading-flow", ReadingFlowDemo);
export const ReadingOrder: Story = story("reading-order", ReadingOrderDemo);
export const NavUp: Story = story("nav-up", NavUpDemo);
export const NavRight: Story = story("nav-right", NavRightDemo);
export const NavDown: Story = story("nav-down", NavDownDemo);
export const NavLeft: Story = story("nav-left", NavLeftDemo);
export const SpatialNavigationContain: Story = story("spatial-navigation-contain", SpatialNavigationContainDemo);
export const SpatialNavigationAction: Story = story("spatial-navigation-action", SpatialNavigationActionDemo);
export const SpatialNavigationFunction: Story = story("spatial-navigation-function", SpatialNavigationFunctionDemo);
