import type { Meta, StoryObj } from "@storybook/react";
import { AnchorNameDemo, AnchorScopeDemo, BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, OverlayDemo, PositionAnchorDemo, PositionAreaDemo, PositionDemo, PositionTryDemo, PositionTryFallbacksDemo, PositionTryOrderDemo, PositionVisibilityDemo, VisibilityDemo, ZIndexDemo } from "../_shared/PositioningContextDemos";
import { standardStory } from "../_vocab/standardStory";

const meta = {
  title: "standard/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Display: Story = standardStory("layouts", "display", DisplayDemo);
export const Visibility: Story = standardStory("layouts", "visibility", VisibilityDemo);
export const Position: Story = standardStory("layouts", "position", PositionDemo);
export const BoxSizing: Story = standardStory("layouts", "box-sizing", BoxSizingDemo);
export const Float: Story = standardStory("layouts", "float", FloatDemo);
export const Clear: Story = standardStory("layouts", "clear", ClearDemo);
export const ZIndex: Story = standardStory("layouts", "z-index", ZIndexDemo);
export const Overlay: Story = standardStory("layouts", "overlay", OverlayDemo);
export const AnchorName: Story = standardStory("layouts", "anchor-name", AnchorNameDemo);
export const AnchorScope: Story = standardStory("layouts", "anchor-scope", AnchorScopeDemo);
export const PositionAnchor: Story = standardStory("layouts", "position-anchor", PositionAnchorDemo);
export const PositionArea: Story = standardStory("layouts", "position-area", PositionAreaDemo);
export const PositionVisibility: Story = standardStory("layouts", "position-visibility", PositionVisibilityDemo);
export const PositionTry: Story = standardStory("layouts", "position-try", PositionTryDemo);
export const PositionTryFallbacks: Story = standardStory("layouts", "position-try-fallbacks", PositionTryFallbacksDemo);
export const PositionTryOrder: Story = standardStory("layouts", "position-try-order", PositionTryOrderDemo);
