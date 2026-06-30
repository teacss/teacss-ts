import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { AnchorNameDemo, BoxDecorationBreakDemo, BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, PositionAnchorDemo, PositionAreaDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "./PositioningDemo";

const meta = {
  title: "standard rules/positioning",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

// display
export const Display: Story = { name: "display", render: () => <DisplayDemo /> };
export const BoxSizing: Story = { name: "box-sizing", render: () => <BoxSizingDemo /> };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: () => <BoxDecorationBreakDemo /> };
export const Visibility: Story = { name: "visibility", render: () => <VisibilityDemo /> };

// positioned layout
export const Position: Story = { name: "position", render: propRender("positioning", "position", PositionDemo) };
export const Inset: Story = { name: "inset", render: propRender("positioning", "inset", InsetDemo) };
export const ZIndex: Story = { name: "z-index", render: () => <ZIndexDemo /> };
export const Float: Story = { name: "float", render: () => <FloatDemo /> };
export const Clear: Story = { name: "clear", render: () => <ClearDemo /> };
export const AnchorName: Story = { name: "anchor-name", render: propRender("positioning", "anchor-name", AnchorNameDemo) };
export const PositionAnchor: Story = { name: "position-anchor", render: propRender("positioning", "position-anchor", PositionAnchorDemo) };
export const PositionArea: Story = { name: "position-area", render: () => <PositionAreaDemo /> };
