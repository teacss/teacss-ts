import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import {
  BackfaceVisibilityDemo,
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
  title: "standard/transforms",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("transforms");

export const Transform: Story = story("transform", TransformDemo);
export const TransformOrigin: Story = story("transform-origin", TransformOriginDemo);
export const TransformBox: Story = story("transform-box", TransformBoxDemo);
export const TransformStyle: Story = story("transform-style", TransformStyleDemo);
export const Translate: Story = story("translate", TranslateDemo);
export const TranslateX: Story = story("translate-x", TranslateXDemo);
export const TranslateY: Story = story("translate-y", TranslateYDemo);
export const TranslateZ: Story = story("translate-z", TranslateZDemo);
export const Scale: Story = story("scale", ScaleDemo);
export const ScaleX: Story = story("scale-x", ScaleXDemo);
export const ScaleY: Story = story("scale-y", ScaleYDemo);
export const ScaleZ: Story = story("scale-z", ScaleZDemo);
export const Rotate: Story = story("rotate", RotateDemo);
export const RotateX: Story = story("rotate-x", RotateXDemo);
export const RotateY: Story = story("rotate-y", RotateYDemo);
export const RotateZ: Story = story("rotate-z", RotateZDemo);
export const Skew: Story = story("skew", SkewDemo);
export const SkewX: Story = story("skew-x", SkewXDemo);
export const SkewY: Story = story("skew-y", SkewYDemo);
export const Perspective: Story = story("perspective", PerspectiveDemo);
export const PerspectiveOrigin: Story = story("perspective-origin", PerspectiveOriginDemo);
export const BackfaceVisibility: Story = story("backface-visibility", BackfaceVisibilityDemo);
export const Zoom: Story = story("zoom", ZoomDemo);
