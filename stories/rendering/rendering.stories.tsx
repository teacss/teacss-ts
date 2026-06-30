import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ImageOrientationDemo, ImageRenderingDemo, TextRenderingDemo, ViewTransitionNameDemo, WillChangeDemo } from "./RenderingDemo";

const meta = {
  title: "standard rules/rendering",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("rendering", "will-change", WillChangeDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("rendering", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("rendering", "image-rendering", ImageRenderingDemo) };
export const ImageOrientation: Story = { name: "image-orientation", render: propRender("rendering", "image-orientation", ImageOrientationDemo) };
export const ViewTransitionName: Story = { name: "view-transition-name", render: propRender("rendering", "view-transition-name", ViewTransitionNameDemo) };
