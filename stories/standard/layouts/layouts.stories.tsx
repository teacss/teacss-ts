import type { Meta, StoryObj } from "@storybook/react";
import { AnchorNameDemo, AnchorScopeDemo, PositionAnchorDemo, PositionAreaDemo, PositionTryDemo, PositionVisibilityDemo } from "@teacss/storybooks/standard/AnchorPositioningDemos";
import { BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "@teacss/storybooks/standard/PositioningContextDemos";
import { standardStories } from "../_vocab/standardStory";

const meta = {
  title: "standard/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("layouts");

export const Display: Story = story("display", DisplayDemo);
export const Visibility: Story = story("visibility", VisibilityDemo);
export const Position: Story = story("position", PositionDemo);
export const BoxSizing: Story = story("box-sizing", BoxSizingDemo);
export const Float: Story = story("float", FloatDemo);
export const Clear: Story = story("clear", ClearDemo);
export const ZIndex: Story = story("z-index", ZIndexDemo);
export const AnchorName: Story = story("anchor-name", AnchorNameDemo);
export const AnchorScope: Story = story("anchor-scope", AnchorScopeDemo);
export const PositionAnchor: Story = story("position-anchor", PositionAnchorDemo);
export const PositionArea: Story = story("position-area", PositionAreaDemo);
export const PositionVisibility: Story = story("position-visibility", PositionVisibilityDemo);
export const PositionTry: Story = story("position-try", PositionTryDemo);
