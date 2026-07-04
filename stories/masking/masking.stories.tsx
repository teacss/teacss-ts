import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";
import { ClipPathDemo, MaskBorderModeDemo, MaskBorderOutsetDemo, MaskBorderRepeatDemo, MaskBorderSliceDemo, MaskBorderSourceDemo, MaskBorderWidthDemo, MaskClipDemo, MaskCompositeDemo, MaskImageDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskRepeatDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

const meta = {
  title: "standard/masking",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ClipPath: Story = standardStory("masking", "clip-path", ClipPathDemo);
export const MaskImage: Story = standardStory("masking", "mask-image", MaskImageDemo);
export const MaskPosition: Story = standardStory("masking", "mask-position", MaskPositionDemo);
export const MaskSize: Story = standardStory("masking", "mask-size", MaskSizeDemo);
export const MaskRepeat: Story = standardStory("masking", "mask-repeat", MaskRepeatDemo);
export const MaskOrigin: Story = standardStory("masking", "mask-origin", MaskOriginDemo);
export const MaskClip: Story = standardStory("masking", "mask-clip", MaskClipDemo);
export const MaskMode: Story = standardStory("masking", "mask-mode", MaskModeDemo);
export const MaskComposite: Story = standardStory("masking", "mask-composite", MaskCompositeDemo);
export const MaskType: Story = standardStory("masking", "mask-type", MaskTypeDemo);
export const MaskBorderSource: Story = standardStory("masking", "mask-border-source", MaskBorderSourceDemo);
export const MaskBorderSlice: Story = standardStory("masking", "mask-border-slice", MaskBorderSliceDemo);
export const MaskBorderWidth: Story = standardStory("masking", "mask-border-width", MaskBorderWidthDemo);
export const MaskBorderOutset: Story = standardStory("masking", "mask-border-outset", MaskBorderOutsetDemo);
export const MaskBorderRepeat: Story = standardStory("masking", "mask-border-repeat", MaskBorderRepeatDemo);
export const MaskBorderMode: Story = standardStory("masking", "mask-border-mode", MaskBorderModeDemo);
export const MaskLinear: Story = standardStory("masking", "mask-linear", MaskLinearDemo);
export const MaskRadial: Story = standardStory("masking", "mask-radial", MaskRadialDemo);
export const MaskConic: Story = standardStory("masking", "mask-conic", MaskConicDemo);
export const MaskEdges: Story = standardStory("masking", "mask-edges", MaskEdgesDemo);
