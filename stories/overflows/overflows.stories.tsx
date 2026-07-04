import type { Meta, StoryObj } from "@storybook/react";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "../_shared/LayoutContextDemos";
import { standardStory } from "../_vocab/standardStory";
import { BlockEllipsisDemo, ContinueDemo, MaxLinesDemo, TextOverflowDemo, TextTruncateDemo } from "../typography/TextDemo";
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
export const TextTruncate: Story = standardStory("overflows", "text-truncate", TextTruncateDemo);
export const BlockEllipsis: Story = standardStory("overflows", "block-ellipsis", BlockEllipsisDemo);
export const LineClamp: Story = standardStory("overflows", "line-clamp", LineClampDemo);
export const MaxLines: Story = standardStory("overflows", "max-lines", MaxLinesDemo);
export const Continue: Story = standardStory("overflows", "continue", ContinueDemo);
