import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { BoxShadowDemo, InsetShadowColorDemo, InsetShadowDemo, InsetShadowOutlineColorDemo, InsetShadowOutlineWidthDemo, ShadowColorDemo, ShadowDemo, ShadowOutlineColorDemo, ShadowOutlineOffsetColorDemo, ShadowOutlineOffsetDemo, ShadowOutlineWidthDemo, TextShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("shadows");

export const Shadow: Story = story("shadow", ShadowDemo);
export const ShadowColor: Story = story("shadow-color", ShadowColorDemo);
export const ShadowOutlineWidth: Story = story("shadow-outline-width", ShadowOutlineWidthDemo);
export const ShadowOutlineColor: Story = story("shadow-outline-color", ShadowOutlineColorDemo);
export const ShadowOutlineOffset: Story = story("shadow-outline-offset", ShadowOutlineOffsetDemo);
export const ShadowOutlineOffsetColor: Story = story("shadow-outline-offset-color", ShadowOutlineOffsetColorDemo);
export const InsetShadow: Story = story("inset-shadow", InsetShadowDemo);
export const InsetShadowColor: Story = story("inset-shadow-color", InsetShadowColorDemo);
export const InsetShadowOutlineWidth: Story = story("inset-shadow-outline-width", InsetShadowOutlineWidthDemo);
export const InsetShadowOutlineColor: Story = story("inset-shadow-outline-color", InsetShadowOutlineColorDemo);
export const TextShadow: Story = story("text-shadow", TextShadowDemo);
export const TextShadowColor: Story = story("text-shadow-color", TextShadowColorDemo);
export const BoxShadow: Story = story("box-shadow", BoxShadowDemo);
