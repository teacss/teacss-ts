import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ClipPathDemo, MaskClipDemo, MaskCompositeDemo, MaskImageDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskRepeatDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

const meta = {
  title: "standard/masking",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("masking");

export const ClipPath: Story = story("clip-path", ClipPathDemo);
export const MaskImage: Story = story("mask-image", MaskImageDemo);
export const MaskPosition: Story = story("mask-position", MaskPositionDemo);
export const MaskSize: Story = story("mask-size", MaskSizeDemo);
export const MaskRepeat: Story = story("mask-repeat", MaskRepeatDemo);
export const MaskOrigin: Story = story("mask-origin", MaskOriginDemo);
export const MaskClip: Story = story("mask-clip", MaskClipDemo);
export const MaskMode: Story = story("mask-mode", MaskModeDemo);
export const MaskComposite: Story = story("mask-composite", MaskCompositeDemo);
export const MaskType: Story = story("mask-type", MaskTypeDemo);
