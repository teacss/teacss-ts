import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const meta = {
  title: "standard/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Opacity: Story = standardStory("compositing", "opacity", OpacityDemo);
export const MixBlendMode: Story = standardStory("compositing", "mix-blend-mode", MixBlendModeDemo);
export const BackgroundBlendMode: Story = standardStory("compositing", "background-blend-mode", BackgroundBlendModeDemo);
export const Isolation: Story = standardStory("compositing", "isolation", IsolationDemo);
