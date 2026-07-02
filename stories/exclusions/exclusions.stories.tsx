import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BorderBoundaryDemo, WrapFlowDemo, WrapThroughDemo } from "../layout/LayoutDemo";

const meta = {
  title: "standard/exclusions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BorderBoundary: Story = { name: "border-boundary", render: propRender("exclusions", "border-boundary", BorderBoundaryDemo) };
export const WrapFlow: Story = { name: "wrap-flow", render: propRender("exclusions", "wrap-flow", WrapFlowDemo) };
export const WrapThrough: Story = { name: "wrap-through", render: propRender("exclusions", "wrap-through", WrapThroughDemo) };
