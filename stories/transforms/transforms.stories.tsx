import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  BackfaceVisibilityDemo,
  OffsetAnchorDemo,
  OffsetDistanceDemo,
  OffsetPathDemo,
  OffsetPositionDemo,
  OffsetRotateDemo,
  PerspectiveDemo,
  PerspectiveOriginDemo,
  RotateDemo,
  RotateXDemo,
  RotateYDemo,
  RotateZDemo,
  ScaleDemo,
  ScaleXDemo,
  ScaleYDemo,
  ScaleZDemo,
  SkewDemo,
  SkewXDemo,
  SkewYDemo,
  TransformBoxDemo,
  TransformDemo,
  TransformOriginDemo,
  TransformStyleDemo,
  TranslateDemo,
  TranslateXDemo,
  TranslateYDemo,
  TranslateZDemo,
  ZoomDemo,
} from "./TransformsDemo";

const meta = {
  title: "standard rules/transforms",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Rotate: Story = { name: "rotate", render: propRender("transforms", "rotate", RotateDemo) };
export const Scale: Story = { name: "scale", render: propRender("transforms", "scale", ScaleDemo) };
export const Translate: Story = { name: "translate", render: propRender("transforms", "translate", TranslateDemo) };
export const Transform: Story = { name: "transform", render: propRender("transforms", "transform", TransformDemo) };
export const TransformBox: Story = { name: "transform-box", render: propRender("transforms", "transform-box", TransformBoxDemo) };
export const TransformStyle: Story = { name: "transform-style", render: propRender("transforms", "transform-style", TransformStyleDemo) };
export const TransformOrigin: Story = { name: "transform-origin", render: propRender("transforms", "transform-origin", TransformOriginDemo) };
export const Perspective: Story = { name: "perspective", render: propRender("transforms", "perspective", PerspectiveDemo) };
export const PerspectiveOrigin: Story = { name: "perspective-origin", render: propRender("transforms", "perspective-origin", PerspectiveOriginDemo) };
export const BackfaceVisibility: Story = { name: "backface-visibility", render: propRender("transforms", "backface-visibility", BackfaceVisibilityDemo) };
export const Skew: Story = { name: "skew", render: propRender("transforms", "skew", SkewDemo) };
export const SkewX: Story = { name: "skew-x", render: propRender("transforms", "skew-x", SkewXDemo) };
export const SkewY: Story = { name: "skew-y", render: propRender("transforms", "skew-y", SkewYDemo) };
export const RotateX: Story = { name: "rotate-x", render: propRender("transforms", "rotate-x", RotateXDemo) };
export const RotateY: Story = { name: "rotate-y", render: propRender("transforms", "rotate-y", RotateYDemo) };
export const RotateZ: Story = { name: "rotate-z", render: propRender("transforms", "rotate-z", RotateZDemo) };
export const ScaleX: Story = { name: "scale-x", render: propRender("transforms", "scale-x", ScaleXDemo) };
export const ScaleY: Story = { name: "scale-y", render: propRender("transforms", "scale-y", ScaleYDemo) };
export const ScaleZ: Story = { name: "scale-z", render: propRender("transforms", "scale-z", ScaleZDemo) };
export const TranslateX: Story = { name: "translate-x", render: propRender("transforms", "translate-x", TranslateXDemo) };
export const TranslateY: Story = { name: "translate-y", render: propRender("transforms", "translate-y", TranslateYDemo) };
export const TranslateZ: Story = { name: "translate-z", render: propRender("transforms", "translate-z", TranslateZDemo) };
export const Zoom: Story = { name: "zoom", render: propRender("transforms", "zoom", ZoomDemo) };
export const OffsetPath: Story = { name: "offset-path", render: propRender("transforms", "offset-path", OffsetPathDemo) };
export const OffsetDistance: Story = { name: "offset-distance", render: propRender("transforms", "offset-distance", OffsetDistanceDemo) };
export const OffsetRotate: Story = { name: "offset-rotate", render: propRender("transforms", "offset-rotate", OffsetRotateDemo) };
export const OffsetAnchor: Story = { name: "offset-anchor", render: propRender("transforms", "offset-anchor", OffsetAnchorDemo) };
export const OffsetPosition: Story = { name: "offset-position", render: propRender("transforms", "offset-position", OffsetPositionDemo) };
