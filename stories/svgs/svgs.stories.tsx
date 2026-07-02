import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/svgs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FillColor: Story = { name: "fill-color", render: propRender("svgs", "fill-color") };
export const FillOpacity: Story = { name: "fill-opacity", render: propRender("svgs", "fill-opacity") };
export const FillRule: Story = { name: "fill-rule", render: propRender("svgs", "fill-rule") };
export const StrokeColor: Story = { name: "stroke-color", render: propRender("svgs", "stroke-color") };
export const StrokeWidth: Story = { name: "stroke-width", render: propRender("svgs", "stroke-width") };
export const StrokeOpacity: Story = { name: "stroke-opacity", render: propRender("svgs", "stroke-opacity") };
export const StrokeDasharray: Story = { name: "stroke-dasharray", render: propRender("svgs", "stroke-dasharray") };
export const StrokeDashoffset: Story = { name: "stroke-dashoffset", render: propRender("svgs", "stroke-dashoffset") };
export const StrokeLinecap: Story = { name: "stroke-linecap", render: propRender("svgs", "stroke-linecap") };
export const StrokeLinejoin: Story = { name: "stroke-linejoin", render: propRender("svgs", "stroke-linejoin") };
export const StrokeMiterlimit: Story = { name: "stroke-miterlimit", render: propRender("svgs", "stroke-miterlimit") };
export const ClipRule: Story = { name: "clip-rule", render: propRender("svgs", "clip-rule") };
export const PaintOrder: Story = { name: "paint-order", render: propRender("svgs", "paint-order") };
export const MarkerStart: Story = { name: "marker-start", render: propRender("svgs", "marker-start") };
export const MarkerMid: Story = { name: "marker-mid", render: propRender("svgs", "marker-mid") };
export const MarkerEnd: Story = { name: "marker-end", render: propRender("svgs", "marker-end") };
