import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { EffectsDemo } from "./EffectsDemo";

const meta = {
  title: "rules/effects",
  component: EffectsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof EffectsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(EffectsDemo) };
export const Opacity: Story = { name: "opacity", render: propRender("effects", "opacity") };
export const MixBlendMode: Story = { name: "mix-blend-mode", render: propRender("effects", "mix-blend-mode") };
