import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/navigations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScreenReader: Story = { name: "screen-reader", render: propRender("navigations", "screen-reader") };
export const ReadingFlow: Story = { name: "reading-flow", render: propRender("navigations", "reading-flow") };
export const ReadingOrder: Story = { name: "reading-order", render: propRender("navigations", "reading-order") };
export const NavUp: Story = { name: "nav-up", render: propRender("navigations", "nav-up") };
export const NavRight: Story = { name: "nav-right", render: propRender("navigations", "nav-right") };
export const NavDown: Story = { name: "nav-down", render: propRender("navigations", "nav-down") };
export const NavLeft: Story = { name: "nav-left", render: propRender("navigations", "nav-left") };
export const SpatialNavigationContain: Story = { name: "spatial-navigation-contain", render: propRender("navigations", "spatial-navigation-contain") };
export const SpatialNavigationAction: Story = { name: "spatial-navigation-action", render: propRender("navigations", "spatial-navigation-action") };
export const SpatialNavigationFunction: Story = { name: "spatial-navigation-function", render: propRender("navigations", "spatial-navigation-function") };
