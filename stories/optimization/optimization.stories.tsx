import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContainDemo, ImageRenderingDemo, TextRenderingDemo, WillChangeDemo } from "./OptimizationDemo";
import { ForcedColorAdjustDemo, ScreenReaderDemo } from "./ScreenReadersDemo";

const meta = {
  title: "rules/optimization",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("optimization", "will-change", WillChangeDemo) };
export const Contain: Story = { name: "contain", render: propRender("optimization", "contain", ContainDemo) };
export const TextRendering: Story = { name: "text-rendering", render: propRender("optimization", "text-rendering", TextRenderingDemo) };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("optimization", "image-rendering", ImageRenderingDemo) };

// accessibility (merged in from the former accessibility category)
export const ForcedColorAdjust: Story = { name: "forced-color-adjust", render: propRender("optimization", "forced-color-adjust", ForcedColorAdjustDemo) };
export const ScreenReader: Story = { name: "screen-reader", render: propRender("optimization", "screen-reader", ScreenReaderDemo) };
