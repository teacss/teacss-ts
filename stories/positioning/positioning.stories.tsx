import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { AnchorNameDemo, BoxDecorationBreakDemo, BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, PositionAnchorDemo, PositionAreaDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "../layout/LayoutsDemo";

const meta = {
  title: "rules/positioning",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// display
export const Display: Story = { name: "display", render: propRender("positioning", "display", DisplayDemo) };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("positioning", "box-sizing", BoxSizingDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("positioning", "box-decoration-break", BoxDecorationBreakDemo) };
export const Visibility: Story = { name: "visibility", render: propRender("positioning", "visibility", VisibilityDemo) };

// positioned layout
export const Position: Story = { name: "position", render: propRender("positioning", "position", PositionDemo) };
export const Inset: Story = { name: "inset", render: propRender("positioning", "inset", InsetDemo) };
export const ZIndex: Story = { name: "z-index", render: propRender("positioning", "z-index", ZIndexDemo) };
export const Float: Story = { name: "float", render: propRender("positioning", "float", FloatDemo) };
export const Clear: Story = { name: "clear", render: propRender("positioning", "clear", ClearDemo) };
export const AnchorName: Story = { name: "anchor-name", render: propRender("positioning", "anchor-name", AnchorNameDemo) };
export const PositionAnchor: Story = { name: "position-anchor", render: propRender("positioning", "position-anchor", PositionAnchorDemo) };
export const PositionArea: Story = { name: "position-area", render: propRender("positioning", "position-area", PositionAreaDemo) };
