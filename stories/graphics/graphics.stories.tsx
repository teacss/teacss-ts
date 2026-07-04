import type { Meta, StoryObj } from "@storybook/react";
import { AspectRatioDemo, ObjectFitDemo, ObjectPositionDemo } from "../_shared/LayoutContextDemos";
import { standardStory } from "../_vocab/standardStory";
import { DynamicRangeLimitDemo } from "../adjustments/InteractivityDemo";
import { ImageOrientationDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, WillChangeDemo } from "./RenderingDemo";

const meta = {
  title: "standard/graphics",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AspectRatio: Story = standardStory("graphics", "aspect-ratio", AspectRatioDemo);
export const ObjectFit: Story = standardStory("graphics", "object-fit", ObjectFitDemo);
export const ObjectPosition: Story = standardStory("graphics", "object-position", ObjectPositionDemo);
export const ImageOrientation: Story = standardStory("graphics", "image-orientation", ImageOrientationDemo);
export const WillChange: Story = standardStory("graphics", "will-change", WillChangeDemo);
export const DynamicRangeLimit: Story = standardStory("graphics", "dynamic-range-limit", DynamicRangeLimitDemo);
export const TextRendering: Story = standardStory("graphics", "text-rendering", TextRenderingDemo);
export const ImageRendering: Story = standardStory("graphics", "image-rendering", ImageRenderingDemo);
export const ImageResolution: Story = standardStory("graphics", "image-resolution", ImageResolutionDemo);
