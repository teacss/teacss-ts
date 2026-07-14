import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { BoxrimColorDemo, BoxrimOffsetColorDemo, BoxrimOffsetDemo, BoxrimWidthDemo, InsetBoxrimColorDemo, InsetBoxrimWidthDemo, InsetShadowColorDemo, InsetShadowDemo, ShadowColorDemo, ShadowDemo, TextShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Shadow: Story = standardStory("shadows", "shadow", ShadowDemo);
export const ShadowColor: Story = standardStory("shadows", "shadow-color", ShadowColorDemo);
export const IShadow: Story = standardStory("shadows", "i-shadow", InsetShadowDemo);
export const IShadowColor: Story = standardStory("shadows", "i-shadow-color", InsetShadowColorDemo);
export const BoxrimWidth: Story = standardStory("shadows", "boxrim-width", BoxrimWidthDemo);
export const BoxrimColor: Story = standardStory("shadows", "boxrim-color", BoxrimColorDemo);
export const BoxrimOffset: Story = standardStory("shadows", "boxrim-offset", BoxrimOffsetDemo);
export const BoxrimOffsetColor: Story = standardStory("shadows", "boxrim-offset-color", BoxrimOffsetColorDemo);
export const IBoxrimWidth: Story = standardStory("shadows", "i-boxrim-width", InsetBoxrimWidthDemo);
export const IBoxrimColor: Story = standardStory("shadows", "i-boxrim-color", InsetBoxrimColorDemo);
export const TextShadow: Story = standardStory("shadows", "text-shadow", TextShadowDemo);
export const TextShadowColor: Story = standardStory("shadows", "text-shadow-color", TextShadowColorDemo);
