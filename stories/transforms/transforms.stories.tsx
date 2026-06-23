import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { PerspectiveDemo, RotateDemo, RotateXDemo, ScaleDemo, ScaleXDemo, SkewXDemo, TransformDemo, TransformOriginDemo, TranslateDemo, ZoomDemo } from "./TransformsDemo";

const meta = {
  title: "rules/transforms",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rotate: Story = { name: "rotate", render: propRender("transforms", "rotate", RotateDemo) };
export const Scale: Story = { name: "scale", render: propRender("transforms", "scale", ScaleDemo) };
export const Translate: Story = { name: "translate", render: propRender("transforms", "translate", TranslateDemo) };
export const Transform: Story = { name: "transform", render: propRender("transforms", "transform", TransformDemo) };
export const TransformBox: Story = { name: "transform-box", render: propRender("transforms", "transform-box") };
export const TransformStyle: Story = { name: "transform-style", render: propRender("transforms", "transform-style") };
export const TransformOrigin: Story = { name: "transform-origin", render: propRender("transforms", "transform-origin", TransformOriginDemo) };
export const Perspective: Story = { name: "perspective", render: propRender("transforms", "perspective", PerspectiveDemo) };
export const PerspectiveOrigin: Story = { name: "perspective-origin", render: propRender("transforms", "perspective-origin") };
export const BackfaceVisibility: Story = { name: "backface-visibility", render: propRender("transforms", "backface-visibility") };
export const Skew: Story = { name: "skew", render: propRender("transforms", "skew") };
export const SkewX: Story = { name: "skew-x", render: propRender("transforms", "skew-x", SkewXDemo) };
export const SkewY: Story = { name: "skew-y", render: propRender("transforms", "skew-y") };
export const RotateX: Story = { name: "rotate-x", render: propRender("transforms", "rotate-x", RotateXDemo) };
export const RotateY: Story = { name: "rotate-y", render: propRender("transforms", "rotate-y") };
export const RotateZ: Story = { name: "rotate-z", render: propRender("transforms", "rotate-z") };
export const ScaleX: Story = { name: "scale-x", render: propRender("transforms", "scale-x", ScaleXDemo) };
export const ScaleY: Story = { name: "scale-y", render: propRender("transforms", "scale-y") };
export const ScaleZ: Story = { name: "scale-z", render: propRender("transforms", "scale-z") };
export const TranslateX: Story = { name: "translate-x", render: propRender("transforms", "translate-x") };
export const TranslateY: Story = { name: "translate-y", render: propRender("transforms", "translate-y") };
export const TranslateZ: Story = { name: "translate-z", render: propRender("transforms", "translate-z") };
export const Zoom: Story = { name: "zoom", render: propRender("transforms", "zoom", ZoomDemo) };
