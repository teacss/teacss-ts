import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/backgrounds",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundColor: Story = { name: "background-color", render: propRender("backgrounds", "background-color") };
export const BackgroundImage: Story = { name: "background-image", render: propRender("backgrounds", "background-image") };
export const BackgroundPosition: Story = { name: "background-position", render: propRender("backgrounds", "background-position") };
export const BackgroundPositionX: Story = { name: "background-position-x", render: propRender("backgrounds", "background-position-x") };
export const BackgroundPositionY: Story = { name: "background-position-y", render: propRender("backgrounds", "background-position-y") };
export const BackgroundSize: Story = { name: "background-size", render: propRender("backgrounds", "background-size") };
export const BackgroundRepeat: Story = { name: "background-repeat", render: propRender("backgrounds", "background-repeat") };
export const BackgroundAttachment: Story = { name: "background-attachment", render: propRender("backgrounds", "background-attachment") };
export const BackgroundOrigin: Story = { name: "background-origin", render: propRender("backgrounds", "background-origin") };
export const BackgroundClip: Story = { name: "background-clip", render: propRender("backgrounds", "background-clip") };
