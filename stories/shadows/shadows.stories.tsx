import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShadowColor: Story = { name: "shadow-color", render: propRender("shadows", "shadow-color") };
export const BoxShadow: Story = { name: "box-shadow", render: propRender("shadows", "box-shadow") };
export const BoxShadowColor: Story = { name: "box-shadow-color", render: propRender("shadows", "box-shadow-color") };
export const BoxShadowOffset: Story = { name: "box-shadow-offset", render: propRender("shadows", "box-shadow-offset") };
export const BoxShadowBlur: Story = { name: "box-shadow-blur", render: propRender("shadows", "box-shadow-blur") };
export const BoxShadowSpread: Story = { name: "box-shadow-spread", render: propRender("shadows", "box-shadow-spread") };
export const BoxShadowPosition: Story = { name: "box-shadow-position", render: propRender("shadows", "box-shadow-position") };
export const InsetShadow: Story = { name: "inset-shadow", render: propRender("shadows", "inset-shadow") };
export const InsetShadowColor: Story = { name: "inset-shadow-color", render: propRender("shadows", "inset-shadow-color") };
export const Ring: Story = { name: "ring", render: propRender("shadows", "ring") };
export const RingWidth: Story = { name: "ring-width", render: propRender("shadows", "ring-width") };
export const RingColor: Story = { name: "ring-color", render: propRender("shadows", "ring-color") };
export const RingOffset: Story = { name: "ring-offset", render: propRender("shadows", "ring-offset") };
export const RingOffsetColor: Story = { name: "ring-offset-color", render: propRender("shadows", "ring-offset-color") };
export const InsetRing: Story = { name: "inset-ring", render: propRender("shadows", "inset-ring") };
export const InsetRingWidth: Story = { name: "inset-ring-width", render: propRender("shadows", "inset-ring-width") };
export const InsetRingColor: Story = { name: "inset-ring-color", render: propRender("shadows", "inset-ring-color") };
export const TextShadow: Story = { name: "text-shadow", render: propRender("shadows", "text-shadow") };
export const TextShadowColor: Story = { name: "text-shadow-color", render: propRender("shadows", "text-shadow-color") };
