import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BackgroundGradientDemo, BorderGradientDemo, CommonGradientDemo, MaskGradientDemo } from "./GradientAssemblyDemo";
import { MaskEdgesDemo } from "./MaskEdgesDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("gradients");

export const CommonGradient: Story = { name: "common-gradient", render: () => <CommonGradientDemo /> };
export const BackgroundGradient: Story = story("background-gradient", BackgroundGradientDemo);
export const BorderGradient: Story = story("border-gradient", BorderGradientDemo);
export const MaskGradient: Story = story("mask-gradient", MaskGradientDemo);
export const MaskEdges: Story = story("mask-edges", MaskEdgesDemo);
