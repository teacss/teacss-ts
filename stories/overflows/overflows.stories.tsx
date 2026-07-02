import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/overflows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overflow: Story = { name: "overflow", render: propRender("overflows", "overflow") };
export const OverflowAnchor: Story = { name: "overflow-anchor", render: propRender("overflows", "overflow-anchor") };
export const OverflowClipMargin: Story = { name: "overflow-clip-margin", render: propRender("overflows", "overflow-clip-margin") };
export const TextOverflow: Story = { name: "text-overflow", render: propRender("overflows", "text-overflow") };
export const TextTruncate: Story = { name: "text-truncate", render: propRender("overflows", "text-truncate") };
export const BlockEllipsis: Story = { name: "block-ellipsis", render: propRender("overflows", "block-ellipsis") };
export const LineClamp: Story = { name: "line-clamp", render: propRender("overflows", "line-clamp") };
export const MaxLines: Story = { name: "max-lines", render: propRender("overflows", "max-lines") };
export const Continue: Story = { name: "continue", render: propRender("overflows", "continue") };
