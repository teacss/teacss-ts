import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ClipRuleDemo, FillDemo, FillOpacityDemo, FillRuleDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDashoffsetDemo, StrokeDemo, StrokeLinecapDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "./SvgDemo";

const meta = {
  title: "standard/svg",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Fill: Story = { name: "fill-color", render: propRender("svg", "fill-color", FillDemo) };
export const FillOpacity: Story = { name: "fill-opacity", render: propRender("svg", "fill-opacity", FillOpacityDemo) };
export const FillRule: Story = { name: "fill-rule", render: propRender("svg", "fill-rule", FillRuleDemo) };
export const ClipRule: Story = { name: "clip-rule", render: propRender("svg", "clip-rule", ClipRuleDemo) };
export const PaintOrder: Story = { name: "paint-order", render: propRender("svg", "paint-order", PaintOrderDemo) };
export const MarkerStart: Story = { name: "marker-start", render: propRender("svg", "marker-start", MarkerStartDemo) };
export const MarkerMid: Story = { name: "marker-mid", render: propRender("svg", "marker-mid", MarkerMidDemo) };
export const MarkerEnd: Story = { name: "marker-end", render: propRender("svg", "marker-end", MarkerEndDemo) };
export const Stroke: Story = { name: "stroke-color", render: propRender("svg", "stroke-color", StrokeDemo) };
export const StrokeWidth: Story = { name: "stroke-width", render: propRender("svg", "stroke-width", StrokeWidthDemo) };
export const StrokeDasharray: Story = { name: "stroke-dasharray", render: propRender("svg", "stroke-dasharray", StrokeDasharrayDemo) };
export const StrokeDashoffset: Story = { name: "stroke-dashoffset", render: propRender("svg", "stroke-dashoffset", StrokeDashoffsetDemo) };
export const StrokeLinecap: Story = { name: "stroke-linecap", render: propRender("svg", "stroke-linecap", StrokeLinecapDemo) };
export const StrokeLinejoin: Story = { name: "stroke-linejoin", render: propRender("svg", "stroke-linejoin", StrokeLinejoinDemo) };
export const StrokeOpacity: Story = { name: "stroke-opacity", render: propRender("svg", "stroke-opacity", StrokeOpacityDemo) };
export const StrokeMiterlimit: Story = { name: "stroke-miterlimit", render: propRender("svg", "stroke-miterlimit", StrokeMiterlimitDemo) };
