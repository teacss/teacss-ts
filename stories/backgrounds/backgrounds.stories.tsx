import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BgConicDemo, BgFromDemo, BgLinearDemo, BgRadialDemo, BgToDemo, BgViaDemo } from "./BackgroundGradientsDemo";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundPositionXDemo, BackgroundPositionYDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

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
export const BackgroundSize: Story = standardStory("backgrounds", "background-size", BackgroundSizeDemo);
export const BackgroundRepeat: Story = standardStory("backgrounds", "background-repeat", BackgroundRepeatDemo);
export const BackgroundAttachment: Story = standardStory("backgrounds", "background-attachment", BackgroundAttachmentDemo);
export const BackgroundOrigin: Story = standardStory("backgrounds", "background-origin", BackgroundOriginDemo);
export const BackgroundClip: Story = standardStory("backgrounds", "background-clip", BackgroundClipDemo);
export const BgLinear: Story = standardStory("backgrounds", "bg-linear", BgLinearDemo);
export const BgRadial: Story = standardStory("backgrounds", "bg-radial", BgRadialDemo);
export const BgConic: Story = standardStory("backgrounds", "bg-conic", BgConicDemo);
export const BgFrom: Story = standardStory("backgrounds", "bg-from", BgFromDemo);
export const BgVia: Story = standardStory("backgrounds", "bg-via", BgViaDemo);
export const BgTo: Story = standardStory("backgrounds", "bg-to", BgToDemo);
