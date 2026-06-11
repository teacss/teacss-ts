import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { TransformsDemo } from "./TransformsDemo";

const meta = {
  title: "rules/transforms",
  component: TransformsDemo,
  parameters: { layout: "padded" },
} satisfies Meta<typeof TransformsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(TransformsDemo) };
export const Rotate: Story = { name: "rotate", render: propRender("transforms", "rotate") };
export const Scale: Story = { name: "scale", render: propRender("transforms", "scale") };
export const Translate: Story = { name: "translate", render: propRender("transforms", "translate") };
export const Transform: Story = { name: "transform", render: propRender("transforms", "transform") };
export const TransformBox: Story = { name: "transform-box", render: propRender("transforms", "transform-box") };
export const TransformStyle: Story = { name: "transform-style", render: propRender("transforms", "transform-style") };
export const TransformOrigin: Story = { name: "transform-origin", render: propRender("transforms", "transform-origin") };
export const Perspective: Story = { name: "perspective", render: propRender("transforms", "perspective") };
export const PerspectiveOrigin: Story = { name: "perspective-origin", render: propRender("transforms", "perspective-origin") };
export const BackfaceVisibility: Story = { name: "backface-visibility", render: propRender("transforms", "backface-visibility") };
