import type { Meta, StoryObj } from "@storybook/react";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { standardStory } from "../_vocab/standardStory";
import { TextOverflowDemo } from "../typography/TextDemo";
import { LineClampDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/overflows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overflow: Story = standardStory("overflows", "overflow", OverflowDemo);
export const OverflowAnchor: Story = standardStory("overflows", "overflow-anchor", OverflowAnchorDemo);
export const OverflowClipMargin: Story = standardStory("overflows", "overflow-clip-margin", OverflowClipMarginDemo);
export const TextOverflow: Story = standardStory("overflows", "text-overflow", TextOverflowDemo);
export const LineClamp: Story = standardStory("overflows", "line-clamp", LineClampDemo);
