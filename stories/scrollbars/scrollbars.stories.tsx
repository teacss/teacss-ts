import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ScrollbarColorDemo, ScrollbarGutterDemo, ScrollbarThumbDemo, ScrollbarTrackDemo, ScrollbarWidthDemo } from "../scrolling/ScrollingDemo";

const meta = {
  title: "standard/scrollbars",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollbarWidth: Story = { name: "scrollbar-width", render: propRender("scrollbars", "scrollbar-width", ScrollbarWidthDemo) };
export const ScrollbarColor: Story = { name: "scrollbar-color", render: propRender("scrollbars", "scrollbar-color", ScrollbarColorDemo) };
export const ScrollbarThumb: Story = { name: "scrollbar-thumb", render: propRender("scrollbars", "scrollbar-thumb", ScrollbarThumbDemo) };
export const ScrollbarTrack: Story = { name: "scrollbar-track", render: propRender("scrollbars", "scrollbar-track", ScrollbarTrackDemo) };
export const ScrollbarGutter: Story = { name: "scrollbar-gutter", render: propRender("scrollbars", "scrollbar-gutter", ScrollbarGutterDemo) };
