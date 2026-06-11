import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { ShadowDemo } from "./ShadowDemo";

const meta = {
  title: "rules/shadow",
  component: ShadowDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ShadowDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(ShadowDemo) };
export const BoxShadow: Story = { name: "box-shadow", render: propRender("shadow", "box-shadow") };
export const InsetShadow: Story = { name: "inset-shadow", render: propRender("shadow", "inset-shadow") };
export const TextShadow: Story = { name: "text-shadow", render: propRender("shadow", "text-shadow") };
export const Ring: Story = { name: "ring", render: propRender("shadow", "ring") };
export const RingColor: Story = { name: "ring-color", render: propRender("shadow", "ring-color") };
