import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { ShadowDemo } from "./ShadowDemo";

const meta = {
  title: "rules/shadow",
  component: ShadowDemo,
} satisfies Meta<typeof ShadowDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(ShadowDemo) };
export const BoxShadow: Story = { name: "box-shadow", render: propRender("shadow", "box-shadow") };
export const InsetShadow: Story = { name: "inset-shadow", render: propRender("shadow", "inset-shadow") };
export const TextShadow: Story = { name: "text-shadow", render: propRender("shadow", "text-shadow") };
export const RingWidth: Story = { name: "ring-width", render: propRender("shadow", "ring-width") };
export const InsetRingWidth: Story = { name: "inset-ring-width", render: propRender("shadow", "inset-ring-width") };
export const RingOffset: Story = { name: "ring-offset", render: propRender("shadow", "ring-offset") };
export const ShadowColor: Story = { name: "shadow-color", render: propRender("shadow", "shadow-color") };
export const InsetShadowColor: Story = { name: "inset-shadow-color", render: propRender("shadow", "inset-shadow-color") };
export const TextShadowColor: Story = { name: "text-shadow-color", render: propRender("shadow", "text-shadow-color") };
export const RingColor: Story = { name: "ring-color", render: propRender("shadow", "ring-color") };
export const InsetRingColor: Story = { name: "inset-ring-color", render: propRender("shadow", "inset-ring-color") };
export const RingOffsetColor: Story = { name: "ring-offset-color", render: propRender("shadow", "ring-offset-color") };
