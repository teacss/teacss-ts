import type { Meta, StoryObj } from "@storybook/react";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStories } from "../_vocab/standardStory";
import { TextOverflowDemo } from "../typography/TextDemo";
import { LineClampDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/overflows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("overflows");

export const Overflow: Story = story("overflow", OverflowDemo);
export const OverflowAnchor: Story = story("overflow-anchor", OverflowAnchorDemo);
export const OverflowClipMargin: Story = story("overflow-clip-margin", OverflowClipMarginDemo);
export const TextOverflow: Story = story("text-overflow", TextOverflowDemo);
export const LineClamp: Story = story("line-clamp", LineClampDemo);
