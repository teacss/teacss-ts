import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { MaskConicAtDemo, MaskGradientDemo, MaskRadialAtDemo, MaskStopsDemo } from "./MaskGradientsDemo";
import {
  ClipPathDemo,
  MaskClipDemo,
  MaskCompositeDemo,
  MaskImageDemo,
  MaskModeDemo,
  MaskOriginDemo,
  MaskPositionDemo,
  MaskRepeatDemo,
  MaskSizeDemo,
  MaskTypeDemo,
} from "./MasksDemo";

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
export const MaskGradient: Story = { name: "mask-gradient", render: propRender("masking", "mask-gradient", MaskGradientDemo) };
export const MaskStops: Story = { name: "mask-stops", render: propRender("masking", "mask-stops", MaskStopsDemo) };
export const MaskRadialAt: Story = { name: "mask-radial-at", render: propRender("masking", "mask-radial-at", MaskRadialAtDemo) };
export const MaskConicAt: Story = { name: "mask-conic-at", render: propRender("masking", "mask-conic-at", MaskConicAtDemo) };
