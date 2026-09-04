import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ScrollbarColorDemo, ScrollbarGutterDemo, ScrollbarThumbDemo, ScrollbarTrackDemo, ScrollbarWidthDemo } from "../scrolling/ScrollingDemo";

const meta = {
  title: "standard/scrollbars",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("scrollbars");

export const ScrollbarWidth: Story = story("scrollbar-width", ScrollbarWidthDemo);
export const ScrollbarColor: Story = story("scrollbar-color", ScrollbarColorDemo);
export const ScrollbarThumb: Story = story("scrollbar-thumb", ScrollbarThumbDemo);
export const ScrollbarTrack: Story = story("scrollbar-track", ScrollbarTrackDemo);
export const ScrollbarGutter: Story = story("scrollbar-gutter", ScrollbarGutterDemo);
