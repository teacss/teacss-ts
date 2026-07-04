import type { Meta, StoryObj } from "@storybook/react";
import { BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, OverlayDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "../_shared/PositioningContextDemos";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Display: Story = { name: "display", render: propRender("layouts", "display", DisplayDemo) };
export const Visibility: Story = { name: "visibility", render: propRender("layouts", "visibility", VisibilityDemo) };
export const Position: Story = { name: "position", render: propRender("layouts", "position", PositionDemo) };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("layouts", "box-sizing", BoxSizingDemo) };
export const Float: Story = { name: "float", render: propRender("layouts", "float", FloatDemo) };
export const Clear: Story = { name: "clear", render: propRender("layouts", "clear", ClearDemo) };
export const Inset: Story = { name: "inset", render: propRender("layouts", "inset", InsetDemo) };
export const ZIndex: Story = { name: "z-index", render: propRender("layouts", "z-index", ZIndexDemo) };
export const Overlay: Story = { name: "overlay", render: propRender("layouts", "overlay", OverlayDemo) };
