import type { Meta, StoryObj } from "@storybook/react";
import { BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, OverlayDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "../_shared/PositioningContextDemos";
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
export const Inset: Story = standardStory("layouts", "inset", InsetDemo);
export const ZIndex: Story = standardStory("layouts", "z-index", ZIndexDemo);
export const Overlay: Story = standardStory("layouts", "overlay", OverlayDemo);
