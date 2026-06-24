import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";
import { ClipPathDemo, MaskClipDemo, MaskCompositeDemo, MaskImageDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskRepeatDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

const meta = {
  title: "rules/masking",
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
export const ClipPath: Story = { name: "clip-path", render: propRender("masking", "clip-path", ClipPathDemo) };

// gradients (merged in from the former mask-gradients category)
export const MaskLinear: Story = { name: "mask-linear", render: propRender("masking", "mask-linear", MaskLinearDemo) };
export const MaskRadial: Story = { name: "mask-radial", render: propRender("masking", "mask-radial", MaskRadialDemo) };
export const MaskConic: Story = { name: "mask-conic", render: propRender("masking", "mask-conic", MaskConicDemo) };
export const MaskEdges: Story = { name: "mask-edges", render: propRender("masking", "mask-edges", MaskEdgesDemo) };
