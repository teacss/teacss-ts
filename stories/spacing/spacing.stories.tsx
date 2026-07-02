import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const meta = {
  title: "standard/spacing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padding: Story = { name: "padding", render: propRender("spacing", "padding", PaddingDemo) };
export const Margin: Story = { name: "margin", render: propRender("spacing", "margin", MarginDemo) };
export const Space: Story = { name: "space", render: propRender("spacing", "space", SpaceDemo) };
