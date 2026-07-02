import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { DynamicRangeLimitDemo } from "../interactivity/InteractivityDemo";
import { ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, WillChangeDemo } from "./RenderingDemo";

const meta = {
  title: "standard/rendering",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("rendering", "will-change", WillChangeDemo) };
export const DynamicRangeLimit: Story = { name: "dynamic-range-limit", render: propRender("rendering", "dynamic-range-limit", DynamicRangeLimitDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("rendering", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("rendering", "image-rendering", ImageRenderingDemo) };
export const ImageResolution: Story = { name: "image-resolution", render: propRender("rendering", "image-resolution", ImageResolutionDemo) };
