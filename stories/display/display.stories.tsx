import type { Meta, StoryObj } from "@storybook/react";
import { BoxDecorationBreakDemo, BoxSizingDemo, DisplayDemo, VisibilityDemo } from "../layout/LayoutsDemo";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "rules/display",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Display: Story = { name: "display", render: propRender("display", "display", DisplayDemo) };
export const BoxSizing: Story = { name: "box-sizing", render: propRender("display", "box-sizing", BoxSizingDemo) };
export const BoxDecorationBreak: Story = { name: "box-decoration-break", render: propRender("display", "box-decoration-break", BoxDecorationBreakDemo) };
export const Visibility: Story = { name: "visibility", render: propRender("display", "visibility", VisibilityDemo) };
