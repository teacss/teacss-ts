import type { Meta, StoryObj } from "@storybook/react";
import { AspectRatioDemo, ObjectFitDemo, ObjectPositionDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStories } from "../_vocab/standardStory";
import { DynamicRangeLimitDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, WillChangeDemo } from "./RenderingDemo";

const meta = {
  title: "standard/graphics",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("graphics");

export const AspectRatio: Story = story("aspect-ratio", AspectRatioDemo);
export const ObjectFit: Story = story("object-fit", ObjectFitDemo);
export const ObjectPosition: Story = story("object-position", ObjectPositionDemo);
export const WillChange: Story = story("will-change", WillChangeDemo);
export const DynamicRangeLimit: Story = story("dynamic-range-limit", DynamicRangeLimitDemo);
export const TextRendering: Story = story("text-rendering", TextRenderingDemo);
export const ImageRendering: Story = story("image-rendering", ImageRenderingDemo);
export const ImageResolution: Story = story("image-resolution", ImageResolutionDemo);
