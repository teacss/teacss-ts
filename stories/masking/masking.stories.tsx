import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/masking",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClipPath: Story = { name: "clip-path", render: propRender("masking", "clip-path") };
export const MaskImage: Story = { name: "mask-image", render: propRender("masking", "mask-image") };
export const MaskPosition: Story = { name: "mask-position", render: propRender("masking", "mask-position") };
export const MaskSize: Story = { name: "mask-size", render: propRender("masking", "mask-size") };
export const MaskRepeat: Story = { name: "mask-repeat", render: propRender("masking", "mask-repeat") };
export const MaskOrigin: Story = { name: "mask-origin", render: propRender("masking", "mask-origin") };
export const MaskClip: Story = { name: "mask-clip", render: propRender("masking", "mask-clip") };
export const MaskMode: Story = { name: "mask-mode", render: propRender("masking", "mask-mode") };
export const MaskComposite: Story = { name: "mask-composite", render: propRender("masking", "mask-composite") };
export const MaskType: Story = { name: "mask-type", render: propRender("masking", "mask-type") };
export const MaskBorderSource: Story = { name: "mask-border-source", render: propRender("masking", "mask-border-source") };
export const MaskBorderSlice: Story = { name: "mask-border-slice", render: propRender("masking", "mask-border-slice") };
export const MaskBorderWidth: Story = { name: "mask-border-width", render: propRender("masking", "mask-border-width") };
export const MaskBorderOutset: Story = { name: "mask-border-outset", render: propRender("masking", "mask-border-outset") };
export const MaskBorderRepeat: Story = { name: "mask-border-repeat", render: propRender("masking", "mask-border-repeat") };
export const MaskBorderMode: Story = { name: "mask-border-mode", render: propRender("masking", "mask-border-mode") };
export const MaskLinear: Story = { name: "mask-linear", render: propRender("masking", "mask-linear") };
export const MaskRadial: Story = { name: "mask-radial", render: propRender("masking", "mask-radial") };
export const MaskConic: Story = { name: "mask-conic", render: propRender("masking", "mask-conic") };
export const MaskEdges: Story = { name: "mask-edges", render: propRender("masking", "mask-edges") };
