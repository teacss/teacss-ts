import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/motions",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const OffsetPath: Story = { name: "offset-path", render: propRender("motions", "offset-path") };
export const OffsetDistance: Story = { name: "offset-distance", render: propRender("motions", "offset-distance") };
export const OffsetRotate: Story = { name: "offset-rotate", render: propRender("motions", "offset-rotate") };
export const OffsetAnchor: Story = { name: "offset-anchor", render: propRender("motions", "offset-anchor") };
export const OffsetPosition: Story = { name: "offset-position", render: propRender("motions", "offset-position") };
