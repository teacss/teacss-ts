import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BackgroundGradientDemo, BorderGradientDemo, CommonGradientDemo, MaskGradientDemo } from "./GradientAssemblyDemo";
import { MaskEdgesDemo } from "./MaskEdgesDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const CommonGradient: Story = { name: "common-gradient", render: () => <CommonGradientDemo /> };
export const BackgroundGradient: Story = standardStory("gradients", "background-gradient", BackgroundGradientDemo);
export const BorderGradient: Story = standardStory("gradients", "border-gradient", BorderGradientDemo);
export const MaskGradient: Story = standardStory("gradients", "mask-gradient", MaskGradientDemo);
export const MaskEdges: Story = standardStory("gradients", "mask-edges", MaskEdgesDemo);
