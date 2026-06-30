import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";
import { ClipPathDemo, MaskBorderModeDemo, MaskBorderOutsetDemo, MaskBorderRepeatDemo, MaskBorderSliceDemo, MaskBorderSourceDemo, MaskBorderWidthDemo, MaskClipDemo, MaskCompositeDemo, MaskImageDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskRepeatDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

const meta = {
  title: "standard rules/masking",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const MaskClip: Story = { name: "mask-clip", render: propRender("masking", "mask-clip", MaskClipDemo) };
export const MaskOrigin: Story = { name: "mask-origin", render: propRender("masking", "mask-origin", MaskOriginDemo) };
export const MaskRepeat: Story = { name: "mask-repeat", render: propRender("masking", "mask-repeat", MaskRepeatDemo) };
export const MaskType: Story = { name: "mask-type", render: propRender("masking", "mask-type", MaskTypeDemo) };
export const MaskMode: Story = { name: "mask-mode", render: propRender("masking", "mask-mode", MaskModeDemo) };
export const MaskComposite: Story = { name: "mask-composite", render: propRender("masking", "mask-composite", MaskCompositeDemo) };
export const MaskSize: Story = { name: "mask-size", render: propRender("masking", "mask-size", MaskSizeDemo) };
export const MaskPosition: Story = { name: "mask-position", render: propRender("masking", "mask-position", MaskPositionDemo) };
export const MaskImage: Story = { name: "mask-image", render: propRender("masking", "mask-image", MaskImageDemo) };
export const MaskBorderSource: Story = { name: "mask-border-source", render: propRender("masking", "mask-border-source", MaskBorderSourceDemo) };
export const MaskBorderSlice: Story = { name: "mask-border-slice", render: propRender("masking", "mask-border-slice", MaskBorderSliceDemo) };
export const MaskBorderWidth: Story = { name: "mask-border-width", render: propRender("masking", "mask-border-width", MaskBorderWidthDemo) };
export const MaskBorderOutset: Story = { name: "mask-border-outset", render: propRender("masking", "mask-border-outset", MaskBorderOutsetDemo) };
export const MaskBorderRepeat: Story = { name: "mask-border-repeat", render: propRender("masking", "mask-border-repeat", MaskBorderRepeatDemo) };
export const MaskBorderMode: Story = { name: "mask-border-mode", render: propRender("masking", "mask-border-mode", MaskBorderModeDemo) };
export const ClipPath: Story = { name: "clip-path", render: propRender("masking", "clip-path", ClipPathDemo) };

// gradients (merged in from the former mask-gradients category)
export const MaskLinear: Story = { name: "mask-linear", render: propRender("masking", "mask-linear", MaskLinearDemo) };
export const MaskRadial: Story = { name: "mask-radial", render: propRender("masking", "mask-radial", MaskRadialDemo) };
export const MaskConic: Story = { name: "mask-conic", render: propRender("masking", "mask-conic", MaskConicDemo) };
export const MaskEdges: Story = { name: "mask-edges", render: propRender("masking", "mask-edges", MaskEdgesDemo) };
