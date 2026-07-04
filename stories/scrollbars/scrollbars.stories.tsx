import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { ScrollbarColorDemo, ScrollbarGutterDemo, ScrollbarThumbDemo, ScrollbarTrackDemo, ScrollbarWidthDemo } from "../scrolling/ScrollingDemo";

const meta = standardMeta("scrollbars");

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollbarWidth: Story = standardStory("scrollbars", "scrollbar-width", ScrollbarWidthDemo);
export const ScrollbarColor: Story = standardStory("scrollbars", "scrollbar-color", ScrollbarColorDemo);
export const ScrollbarThumb: Story = standardStory("scrollbars", "scrollbar-thumb", ScrollbarThumbDemo);
export const ScrollbarTrack: Story = standardStory("scrollbars", "scrollbar-track", ScrollbarTrackDemo);
export const ScrollbarGutter: Story = standardStory("scrollbars", "scrollbar-gutter", ScrollbarGutterDemo);
