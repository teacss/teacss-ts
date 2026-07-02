import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ImageOrientationDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, ViewTransitionNameDemo, WillChangeDemo } from "./RenderingDemo";

const meta = {
  title: "standard/rendering",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("rendering", "will-change", WillChangeDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("rendering", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("rendering", "image-rendering", ImageRenderingDemo) };
export const ImageOrientation: Story = { name: "image-orientation", render: propRender("rendering", "image-orientation", ImageOrientationDemo) };
export const ImageResolution: Story = { name: "image-resolution", render: propRender("rendering", "image-resolution", ImageResolutionDemo) };
export const ViewTransitionName: Story = { name: "view-transition-name", render: propRender("rendering", "view-transition-name", ViewTransitionNameDemo) };
export const ViewTransitionClass: Story = { name: "view-transition-class", render: propRender("rendering", "view-transition-class") };
export const ViewTransitionGroup: Story = { name: "view-transition-group", render: propRender("rendering", "view-transition-group") };
export const ViewTransitionScope: Story = { name: "view-transition-scope", render: propRender("rendering", "view-transition-scope") };
