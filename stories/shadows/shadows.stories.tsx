import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { InsetRingColorDemo, InsetRingDemo, InsetRingWidthDemo, InsetShadowColorDemo, InsetShadowDemo, RingColorDemo, RingDemo, RingOffsetColorDemo, RingOffsetDemo, RingWidthDemo, ShadowColorDemo, ShadowDemo, TextShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shadow: Story = standardStory("shadows", "shadow", ShadowDemo);
export const ShadowColor: Story = standardStory("shadows", "shadow-color", ShadowColorDemo);
export const IShadow: Story = standardStory("shadows", "i-shadow", InsetShadowDemo);
export const IShadowColor: Story = standardStory("shadows", "i-shadow-color", InsetShadowColorDemo);
export const Ring: Story = standardStory("shadows", "ring", RingDemo);
export const RingWidth: Story = standardStory("shadows", "ring-width", RingWidthDemo);
export const RingColor: Story = standardStory("shadows", "ring-color", RingColorDemo);
export const RingOffset: Story = standardStory("shadows", "ring-offset", RingOffsetDemo);
export const RingOffsetColor: Story = standardStory("shadows", "ring-offset-color", RingOffsetColorDemo);
export const IRing: Story = standardStory("shadows", "i-ring", InsetRingDemo);
export const IRingWidth: Story = standardStory("shadows", "i-ring-width", InsetRingWidthDemo);
export const IRingColor: Story = standardStory("shadows", "i-ring-color", InsetRingColorDemo);
export const TextShadow: Story = standardStory("shadows", "text-shadow", TextShadowDemo);
export const TextShadowColor: Story = standardStory("shadows", "text-shadow-color", TextShadowColorDemo);
