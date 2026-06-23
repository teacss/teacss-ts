import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MixBlendModeDemo, OpacityDemo } from "./EffectsDemo";

const meta = {
  title: "rules/effects",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opacity: Story = { name: "opacity", render: propRender("effects", "opacity", OpacityDemo) };
export const MixBlendMode: Story = { name: "mix-blend-mode", render: propRender("effects", "mix-blend-mode", MixBlendModeDemo) };
