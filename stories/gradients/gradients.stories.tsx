import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BgConicDemo, BgFromDemo, BgLinearDemo, BgRadialDemo, BgToDemo, BgViaDemo } from "../backgrounds/BackgroundGradientsDemo";
import { BorderConicDemo, BorderFromDemo, BorderLinearDemo, BorderRadialDemo, BorderToDemo, BorderViaDemo } from "../borders/BorderGradientsDemo";

const meta = {
  title: "standard/gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BgLinear: Story = standardStory("gradients", "bg-linear", BgLinearDemo);
export const BgRadial: Story = standardStory("gradients", "bg-radial", BgRadialDemo);
export const BgConic: Story = standardStory("gradients", "bg-conic", BgConicDemo);
export const BgFrom: Story = standardStory("gradients", "bg-from", BgFromDemo);
export const BgVia: Story = standardStory("gradients", "bg-via", BgViaDemo);
export const BgTo: Story = standardStory("gradients", "bg-to", BgToDemo);
export const BorderLinear: Story = standardStory("gradients", "border-linear", BorderLinearDemo);
export const BorderRadial: Story = standardStory("gradients", "border-radial", BorderRadialDemo);
export const BorderConic: Story = standardStory("gradients", "border-conic", BorderConicDemo);
export const BorderFrom: Story = standardStory("gradients", "border-from", BorderFromDemo);
export const BorderVia: Story = standardStory("gradients", "border-via", BorderViaDemo);
export const BorderTo: Story = standardStory("gradients", "border-to", BorderToDemo);
