import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { InsetShadowColorDemo, InsetShadowDemo, InsetShadowOutlineColorDemo, InsetShadowOutlineWidthDemo, ShadowColorDemo, ShadowDemo, ShadowOutlineColorDemo, ShadowOutlineOffsetColorDemo, ShadowOutlineOffsetDemo, ShadowOutlineWidthDemo, TextShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shadow: Story = standardStory("shadows", "shadow", ShadowDemo);
export const ShadowColor: Story = standardStory("shadows", "shadow-color", ShadowColorDemo);
export const IShadow: Story = standardStory("shadows", "i-shadow", InsetShadowDemo);
export const IShadowColor: Story = standardStory("shadows", "i-shadow-color", InsetShadowColorDemo);
export const ShadowOutlineWidth: Story = standardStory("shadows", "shadow-outline-width", ShadowOutlineWidthDemo);
export const ShadowOutlineColor: Story = standardStory("shadows", "shadow-outline-color", ShadowOutlineColorDemo);
export const ShadowOutlineOffset: Story = standardStory("shadows", "shadow-outline-offset", ShadowOutlineOffsetDemo);
export const ShadowOutlineOffsetColor: Story = standardStory("shadows", "shadow-outline-offset-color", ShadowOutlineOffsetColorDemo);
export const IShadowOutlineWidth: Story = standardStory("shadows", "i-shadow-outline-width", InsetShadowOutlineWidthDemo);
export const IShadowOutlineColor: Story = standardStory("shadows", "i-shadow-outline-color", InsetShadowOutlineColorDemo);
export const TextShadow: Story = standardStory("shadows", "text-shadow", TextShadowDemo);
export const TextShadowColor: Story = standardStory("shadows", "text-shadow-color", TextShadowColorDemo);
