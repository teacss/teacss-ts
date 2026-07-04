import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { OutlineColorDemo, OutlineDemo, OutlineOffsetDemo, OutlineStyleDemo, OutlineWidthDemo } from "../borders/BordersDemo";

const meta = {
  title: "standard/outlines",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outline: Story = standardStory("outlines", "outline", OutlineDemo);
export const OutlineWidth: Story = standardStory("outlines", "outline-width", OutlineWidthDemo);
export const OutlineStyle: Story = standardStory("outlines", "outline-style", OutlineStyleDemo);
export const OutlineColor: Story = standardStory("outlines", "outline-color", OutlineColorDemo);
export const OutlineOffset: Story = standardStory("outlines", "outline-offset", OutlineOffsetDemo);
