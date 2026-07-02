import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/anchors",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AnchorName: Story = { name: "anchor-name", render: propRender("anchors", "anchor-name") };
export const AnchorScope: Story = { name: "anchor-scope", render: propRender("anchors", "anchor-scope") };
export const PositionAnchor: Story = { name: "position-anchor", render: propRender("anchors", "position-anchor") };
export const PositionArea: Story = { name: "position-area", render: propRender("anchors", "position-area") };
export const PositionVisibility: Story = { name: "position-visibility", render: propRender("anchors", "position-visibility") };
export const PositionTryFallbacks: Story = { name: "position-try-fallbacks", render: propRender("anchors", "position-try-fallbacks") };
export const PositionTryOrder: Story = { name: "position-try-order", render: propRender("anchors", "position-try-order") };
