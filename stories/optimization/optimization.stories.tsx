import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContainDemo, ImageRenderingDemo, TextRenderingDemo, WillChangeDemo } from "./OptimizationDemo";

const meta = {
  title: "rules/optimization",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("optimization", "will-change", WillChangeDemo) };
export const Contain: Story = { name: "contain", render: propRender("optimization", "contain", ContainDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("optimization", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("optimization", "image-rendering", ImageRenderingDemo) };
