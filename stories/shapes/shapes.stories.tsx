import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/shapes",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShapeOutside: Story = { name: "shape-outside", render: propRender("shapes", "shape-outside") };
export const ShapeInside: Story = { name: "shape-inside", render: propRender("shapes", "shape-inside") };
export const ShapeMargin: Story = { name: "shape-margin", render: propRender("shapes", "shape-margin") };
export const ShapeImageThreshold: Story = { name: "shape-image-threshold", render: propRender("shapes", "shape-image-threshold") };
