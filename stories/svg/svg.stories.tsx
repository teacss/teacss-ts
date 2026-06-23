import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { SvgDemo } from "./SvgDemo";

const meta = {
  title: "rules/svg",
  component: SvgDemo,
} satisfies Meta<typeof SvgDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(SvgDemo) };
export const Fill: Story = { name: "fill", render: propRender("svg", "fill") };
export const Stroke: Story = { name: "stroke", render: propRender("svg", "stroke") };
export const StrokeWidth: Story = { name: "stroke-width", render: propRender("svg", "stroke-width") };
export const StrokeDasharray: Story = { name: "stroke-dasharray", render: propRender("svg", "stroke-dasharray") };
export const StrokeDashoffset: Story = { name: "stroke-dashoffset", render: propRender("svg", "stroke-dashoffset") };
export const StrokeLinecap: Story = { name: "stroke-linecap", render: propRender("svg", "stroke-linecap") };
export const StrokeLinejoin: Story = { name: "stroke-linejoin", render: propRender("svg", "stroke-linejoin") };
export const FillRule: Story = { name: "fill-rule", render: propRender("svg", "fill-rule") };
export const ClipRule: Story = { name: "clip-rule", render: propRender("svg", "clip-rule") };
export const PaintOrder: Story = { name: "paint-order", render: propRender("svg", "paint-order") };
export const FillOpacity: Story = { name: "fill-opacity", render: propRender("svg", "fill-opacity") };
export const StrokeOpacity: Story = { name: "stroke-opacity", render: propRender("svg", "stroke-opacity") };
export const StrokeMiterlimit: Story = { name: "stroke-miterlimit", render: propRender("svg", "stroke-miterlimit") };
