import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { AspectRatioDemo, ObjectFitDemo, ObjectPositionDemo } from "../layout/LayoutDemo";
import { ImageOrientationDemo } from "../rendering/RenderingDemo";

const meta = {
  title: "standard/framing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const AspectRatio: Story = { name: "aspect-ratio", render: propRender("framing", "aspect-ratio", AspectRatioDemo) };
export const ObjectFit: Story = { name: "object-fit", render: propRender("framing", "object-fit", ObjectFitDemo) };
export const ObjectPosition: Story = { name: "object-position", render: propRender("framing", "object-position", ObjectPositionDemo) };
export const ImageOrientation: Story = { name: "image-orientation", render: propRender("framing", "image-orientation", ImageOrientationDemo) };
