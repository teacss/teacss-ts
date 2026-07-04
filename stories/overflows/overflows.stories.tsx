import type { Meta, StoryObj } from "@storybook/react";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "../_shared/LayoutContextDemos";
import { propRender } from "../_vocab/vocabRender";
import { TextOverflowDemo } from "../typography/TextDemo";
import { LineClampDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/overflows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overflow: Story = { name: "overflow", render: propRender("overflows", "overflow", OverflowDemo) };
export const OverflowAnchor: Story = { name: "overflow-anchor", render: propRender("overflows", "overflow-anchor", OverflowAnchorDemo) };
export const OverflowClipMargin: Story = { name: "overflow-clip-margin", render: propRender("overflows", "overflow-clip-margin", OverflowClipMarginDemo) };
export const TextOverflow: Story = { name: "text-overflow", render: propRender("overflows", "text-overflow", TextOverflowDemo) };
export const TextTruncate: Story = { name: "text-truncate", render: propRender("overflows", "text-truncate") };
export const BlockEllipsis: Story = { name: "block-ellipsis", render: propRender("overflows", "block-ellipsis") };
export const LineClamp: Story = { name: "line-clamp", render: propRender("overflows", "line-clamp", LineClampDemo) };
export const MaxLines: Story = { name: "max-lines", render: propRender("overflows", "max-lines") };
export const Continue: Story = { name: "continue", render: propRender("overflows", "continue") };
