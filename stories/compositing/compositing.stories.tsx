import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BackgroundBlendModeDemo } from "../backgrounds/BackgroundsDemo";
import { IsolationDemo } from "../layout/LayoutsDemo";
import { MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const meta = {
  title: "rules/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Isolation: Story = { name: "isolation", render: propRender("compositing", "isolation", IsolationDemo) };
export const MixBlendMode: Story = { name: "mix-blend-mode", render: propRender("compositing", "mix-blend-mode", MixBlendModeDemo) };
export const BackgroundBlendMode: Story = { name: "background-blend-mode", render: propRender("compositing", "background-blend-mode", BackgroundBlendModeDemo) };
export const Opacity: Story = { name: "opacity", render: propRender("compositing", "opacity", OpacityDemo) };
