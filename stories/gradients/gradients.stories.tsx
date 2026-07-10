import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BackgroundGradientDemo, BorderGradientDemo, GradientComponentsDemo } from "./GradientAssemblyDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const GradientComponents: Story = { name: "gradient-components", render: () => <GradientComponentsDemo /> };
export const BackgroundGradient: Story = standardStory("gradients", "background-gradient", BackgroundGradientDemo);
export const BorderGradient: Story = standardStory("gradients", "border-gradient", BorderGradientDemo);
