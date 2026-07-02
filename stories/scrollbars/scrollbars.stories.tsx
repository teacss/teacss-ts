import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/scrollbars",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ScrollbarWidth: Story = { name: "scrollbar-width", render: propRender("scrollbars", "scrollbar-width") };
export const ScrollbarColor: Story = { name: "scrollbar-color", render: propRender("scrollbars", "scrollbar-color") };
export const ScrollbarThumb: Story = { name: "scrollbar-thumb", render: propRender("scrollbars", "scrollbar-thumb") };
export const ScrollbarTrack: Story = { name: "scrollbar-track", render: propRender("scrollbars", "scrollbar-track") };
export const ScrollbarGutter: Story = { name: "scrollbar-gutter", render: propRender("scrollbars", "scrollbar-gutter") };
