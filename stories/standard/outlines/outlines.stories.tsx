import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { OutlineColorDemo, OutlineDemo, OutlineOffsetDemo, OutlineStyleDemo, OutlineWidthDemo } from "../borders/BordersDemo";

const meta = {
  title: "standard/outlines",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("outlines");

export const Outline: Story = story("outline", OutlineDemo);
export const OutlineWidth: Story = story("outline-width", OutlineWidthDemo);
export const OutlineStyle: Story = story("outline-style", OutlineStyleDemo);
export const OutlineColor: Story = story("outline-color", OutlineColorDemo);
export const OutlineOffset: Story = story("outline-offset", OutlineOffsetDemo);
