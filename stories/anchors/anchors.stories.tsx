import type { Meta, StoryObj } from "@storybook/react";
import { AnchorNameDemo, AnchorScopeDemo, PositionAnchorDemo, PositionAreaDemo, PositionTryFallbacksDemo, PositionTryOrderDemo, PositionVisibilityDemo } from "../_shared/PositioningContextDemos";
import { standardStory } from "../_vocab/standardStory";

const meta = {
  title: "standard/anchors",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AnchorName: Story = standardStory("anchors", "anchor-name", AnchorNameDemo);
export const AnchorScope: Story = standardStory("anchors", "anchor-scope", AnchorScopeDemo);
export const PositionAnchor: Story = standardStory("anchors", "position-anchor", PositionAnchorDemo);
export const PositionArea: Story = standardStory("anchors", "position-area", PositionAreaDemo);
export const PositionVisibility: Story = standardStory("anchors", "position-visibility", PositionVisibilityDemo);
export const PositionTryFallbacks: Story = standardStory("anchors", "position-try-fallbacks", PositionTryFallbacksDemo);
export const PositionTryOrder: Story = standardStory("anchors", "position-try-order", PositionTryOrderDemo);
