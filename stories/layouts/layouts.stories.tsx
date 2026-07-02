import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BoxSizingDemo, ClearDemo, DisplayDemo, FloatDemo, InsetDemo, PositionDemo, VisibilityDemo, ZIndexDemo } from "../positioning/PositioningDemo";

const meta = {
  title: "standard/layouts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Display: Story = { name: "display", render: () => <DisplayDemo /> };
export const Visibility: Story = { name: "visibility", render: () => <VisibilityDemo /> };
export const Position: Story = { name: "position", render: () => <PositionDemo /> };
export const BoxSizing: Story = { name: "box-sizing", render: () => <BoxSizingDemo /> };
export const Float: Story = { name: "float", render: () => <FloatDemo /> };
export const Clear: Story = { name: "clear", render: () => <ClearDemo /> };
export const Inset: Story = { name: "inset", render: () => <InsetDemo /> };
export const ZIndex: Story = { name: "z-index", render: () => <ZIndexDemo /> };
export const Overlay: Story = { name: "overlay", render: propRender("layouts", "overlay") };
