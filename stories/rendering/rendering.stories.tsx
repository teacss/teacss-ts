import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ImageRenderingDemo, TextRenderingDemo, WillChangeDemo } from "./OptimizationDemo";

const meta = {
  title: "rules/rendering",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("rendering", "will-change", WillChangeDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("rendering", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("rendering", "image-rendering", ImageRenderingDemo) };
