import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/rendering",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WillChange: Story = { name: "will-change", render: propRender("rendering", "will-change") };
export const DynamicRangeLimit: Story = { name: "dynamic-range-limit", render: propRender("rendering", "dynamic-range-limit") };
export const TextRendering: Story = { name: "text-rendering", render: propRender("rendering", "text-rendering") };
export const ImageRendering: Story = { name: "image-rendering", render: propRender("rendering", "image-rendering") };
export const ImageResolution: Story = { name: "image-resolution", render: propRender("rendering", "image-resolution") };
