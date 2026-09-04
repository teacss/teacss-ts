import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

const meta = {
  title: "standard/compositing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("compositing");

export const Opacity: Story = story("opacity", OpacityDemo);
export const MixBlendMode: Story = story("mix-blend-mode", MixBlendModeDemo);
export const BackgroundBlendMode: Story = story("background-blend-mode", BackgroundBlendModeDemo);
export const Isolation: Story = story("isolation", IsolationDemo);
