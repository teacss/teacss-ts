import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { DynamicRangeLimitDemo } from "../interactivity/InteractivityDemo";
import { AspectRatioDemo, ObjectFitDemo, ObjectPositionDemo } from "../layout/LayoutDemo";
import { ImageOrientationDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, WillChangeDemo } from "../rendering/RenderingDemo";

const meta = {
  title: "standard/graphics",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AspectRatio: Story = { name: "aspect-ratio", render: propRender("graphics", "aspect-ratio", AspectRatioDemo) };
export const ObjectFit: Story = { name: "object-fit", render: propRender("graphics", "object-fit", ObjectFitDemo) };
export const ObjectPosition: Story = { name: "object-position", render: propRender("graphics", "object-position", ObjectPositionDemo) };
export const ImageOrientation: Story = { name: "image-orientation", render: propRender("graphics", "image-orientation", ImageOrientationDemo) };
export const WillChange: Story = { name: "will-change", render: propRender("graphics", "will-change", WillChangeDemo) };
export const DynamicRangeLimit: Story = { name: "dynamic-range-limit", render: propRender("graphics", "dynamic-range-limit", DynamicRangeLimitDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("graphics", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("graphics", "image-rendering", ImageRenderingDemo) };
export const ImageResolution: Story = { name: "image-resolution", render: propRender("graphics", "image-resolution", ImageResolutionDemo) };
