import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ShapeImageThresholdDemo, ShapeInsideDemo, ShapeMarginDemo, ShapeOutsideDemo } from "../layout/LayoutDemo";

const meta = {
  title: "standard/shapes",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShapeOutside: Story = { name: "shape-outside", render: propRender("shapes", "shape-outside", ShapeOutsideDemo) };
export const ShapeInside: Story = { name: "shape-inside", render: propRender("shapes", "shape-inside", ShapeInsideDemo) };
export const ShapeMargin: Story = { name: "shape-margin", render: propRender("shapes", "shape-margin", ShapeMarginDemo) };
export const ShapeImageThreshold: Story = { name: "shape-image-threshold", render: propRender("shapes", "shape-image-threshold", ShapeImageThresholdDemo) };
