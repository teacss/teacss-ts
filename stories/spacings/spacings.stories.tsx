import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingsDemo";

const meta = {
  title: "rules/spacings",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padding: Story = { name: "padding", render: propRender("spacings", "padding", PaddingDemo) };
export const Margin: Story = { name: "margin", render: propRender("spacings", "margin", MarginDemo) };
export const Space: Story = { name: "space", render: propRender("spacings", "space", SpaceDemo) };
