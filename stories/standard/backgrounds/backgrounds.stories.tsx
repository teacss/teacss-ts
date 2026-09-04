import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

const meta = {
  title: "standard/backgrounds",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("backgrounds");

export const BackgroundColor: Story = story("background-color", BackgroundColorDemo);
export const BackgroundImage: Story = story("background-image", BackgroundImageDemo);
export const BackgroundPosition: Story = story("background-position", BackgroundPositionDemo);
export const BackgroundSize: Story = story("background-size", BackgroundSizeDemo);
export const BackgroundRepeat: Story = story("background-repeat", BackgroundRepeatDemo);
export const BackgroundAttachment: Story = story("background-attachment", BackgroundAttachmentDemo);
export const BackgroundOrigin: Story = story("background-origin", BackgroundOriginDemo);
export const BackgroundClip: Story = story("background-clip", BackgroundClipDemo);
