import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BackgroundGradientDemo, BorderGradientDemo, MaskBorderGradientDemo } from "./GradientAssemblyDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundGradient: Story = standardStory("gradients", "background-gradient", BackgroundGradientDemo);
export const BorderGradient: Story = standardStory("gradients", "border-gradient", BorderGradientDemo);
export const MaskBorderGradient: Story = standardStory("gradients", "mask-border-gradient", MaskBorderGradientDemo);
