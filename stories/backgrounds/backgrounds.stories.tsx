import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionBlockDemo, BackgroundPositionDemo, BackgroundPositionInlineDemo, BackgroundPositionXDemo, BackgroundPositionYDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

const meta = {
  title: "standard/backgrounds",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundColor: Story = standardStory("backgrounds", "background-color", BackgroundColorDemo);
export const BackgroundImage: Story = standardStory("backgrounds", "background-image", BackgroundImageDemo);
export const BackgroundPosition: Story = standardStory("backgrounds", "background-position", BackgroundPositionDemo);
export const BackgroundPositionX: Story = standardStory("backgrounds", "background-position-x", BackgroundPositionXDemo);
export const BackgroundPositionY: Story = standardStory("backgrounds", "background-position-y", BackgroundPositionYDemo);
export const BackgroundPositionInline: Story = standardStory("backgrounds", "background-position-inline", BackgroundPositionInlineDemo);
export const BackgroundPositionBlock: Story = standardStory("backgrounds", "background-position-block", BackgroundPositionBlockDemo);
export const BackgroundSize: Story = standardStory("backgrounds", "background-size", BackgroundSizeDemo);
export const BackgroundRepeat: Story = standardStory("backgrounds", "background-repeat", BackgroundRepeatDemo);
export const BackgroundAttachment: Story = standardStory("backgrounds", "background-attachment", BackgroundAttachmentDemo);
export const BackgroundOrigin: Story = standardStory("backgrounds", "background-origin", BackgroundOriginDemo);
export const BackgroundClip: Story = standardStory("backgrounds", "background-clip", BackgroundClipDemo);
