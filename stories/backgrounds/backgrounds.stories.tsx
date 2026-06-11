import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { BackgroundsDemo } from "./BackgroundsDemo";

const meta = {
  title: "rules/backgrounds",
  component: BackgroundsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BackgroundsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(BackgroundsDemo) };
export const BackgroundColor: Story = { name: "background-color", render: propRender("backgrounds", "background-color") };
export const BackgroundPosition: Story = { name: "background-position", render: propRender("backgrounds", "background-position") };
export const BackgroundOrigin: Story = { name: "background-origin", render: propRender("backgrounds", "background-origin") };
export const BackgroundRepeat: Story = { name: "background-repeat", render: propRender("backgrounds", "background-repeat") };
export const BackgroundClip: Story = { name: "background-clip", render: propRender("backgrounds", "background-clip") };
export const BackgroundImage: Story = { name: "background-image", render: propRender("backgrounds", "background-image") };
export const BackgroundAttachment: Story = { name: "background-attachment", render: propRender("backgrounds", "background-attachment") };
export const BackgroundBlendMode: Story = { name: "background-blend-mode", render: propRender("backgrounds", "background-blend-mode") };
export const BackgroundSize: Story = { name: "background-size", render: propRender("backgrounds", "background-size") };
