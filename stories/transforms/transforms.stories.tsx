import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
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

export const Transform: Story = standardStory("transforms", "transform", TransformDemo);
export const TransformOrigin: Story = standardStory("transforms", "transform-origin", TransformOriginDemo);
export const TransformBox: Story = standardStory("transforms", "transform-box", TransformBoxDemo);
export const TransformStyle: Story = standardStory("transforms", "transform-style", TransformStyleDemo);
export const Translate: Story = standardStory("transforms", "translate", TranslateDemo);
export const TranslateX: Story = standardStory("transforms", "translate-x", TranslateXDemo);
export const TranslateY: Story = standardStory("transforms", "translate-y", TranslateYDemo);
export const TranslateZ: Story = standardStory("transforms", "translate-z", TranslateZDemo);
export const Scale: Story = standardStory("transforms", "scale", ScaleDemo);
export const ScaleX: Story = standardStory("transforms", "scale-x", ScaleXDemo);
export const ScaleY: Story = standardStory("transforms", "scale-y", ScaleYDemo);
export const ScaleZ: Story = standardStory("transforms", "scale-z", ScaleZDemo);
export const Rotate: Story = standardStory("transforms", "rotate", RotateDemo);
export const RotateX: Story = standardStory("transforms", "rotate-x", RotateXDemo);
export const RotateY: Story = standardStory("transforms", "rotate-y", RotateYDemo);
export const RotateZ: Story = standardStory("transforms", "rotate-z", RotateZDemo);
export const Skew: Story = standardStory("transforms", "skew", SkewDemo);
export const SkewX: Story = standardStory("transforms", "skew-x", SkewXDemo);
export const SkewY: Story = standardStory("transforms", "skew-y", SkewYDemo);
export const Perspective: Story = standardStory("transforms", "perspective", PerspectiveDemo);
export const PerspectiveOrigin: Story = standardStory("transforms", "perspective-origin", PerspectiveOriginDemo);
export const BackfaceVisibility: Story = standardStory("transforms", "backface-visibility", BackfaceVisibilityDemo);
export const Zoom: Story = standardStory("transforms", "zoom", ZoomDemo);
