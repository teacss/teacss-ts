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
  title: "rules/masks",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const MaskClip: Story = { name: "mask-clip", render: propRender("masks", "mask-clip", MaskClipDemo) };
export const MaskOrigin: Story = { name: "mask-origin", render: propRender("masks", "mask-origin", MaskOriginDemo) };
export const MaskRepeat: Story = { name: "mask-repeat", render: propRender("masks", "mask-repeat", MaskRepeatDemo) };
export const MaskType: Story = { name: "mask-type", render: propRender("masks", "mask-type", MaskTypeDemo) };
export const MaskMode: Story = { name: "mask-mode", render: propRender("masks", "mask-mode", MaskModeDemo) };
export const MaskComposite: Story = { name: "mask-composite", render: propRender("masks", "mask-composite", MaskCompositeDemo) };
export const MaskSize: Story = { name: "mask-size", render: propRender("masks", "mask-size", MaskSizeDemo) };
export const MaskPosition: Story = { name: "mask-position", render: propRender("masks", "mask-position", MaskPositionDemo) };
export const MaskImage: Story = { name: "mask-image", render: propRender("masks", "mask-image", MaskImageDemo) };
export const ClipPath: Story = { name: "clip-path", render: propRender("masks", "clip-path", ClipPathDemo) };

// gradients (merged in from the former mask-gradients category)
export const MaskGradient: Story = { name: "mask-gradient", render: propRender("masks", "mask-gradient", MaskGradientDemo) };
export const MaskStops: Story = { name: "mask-stops", render: propRender("masks", "mask-stops", MaskStopsDemo) };
export const MaskRadialAt: Story = { name: "mask-radial-at", render: propRender("masks", "mask-radial-at", MaskRadialAtDemo) };
export const MaskConicAt: Story = { name: "mask-conic-at", render: propRender("masks", "mask-conic-at", MaskConicAtDemo) };
