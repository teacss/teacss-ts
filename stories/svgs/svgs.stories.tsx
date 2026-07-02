import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ClipRuleDemo, FillDemo, FillOpacityDemo, FillRuleDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDashoffsetDemo, StrokeDemo, StrokeLinecapDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "../svg/SvgDemo";

const meta = {
  title: "standard/svgs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FillColor: Story = { name: "fill-color", render: propRender("svgs", "fill-color", FillDemo) };
export const FillOpacity: Story = { name: "fill-opacity", render: propRender("svgs", "fill-opacity", FillOpacityDemo) };
export const FillRule: Story = { name: "fill-rule", render: propRender("svgs", "fill-rule", FillRuleDemo) };
export const StrokeColor: Story = { name: "stroke-color", render: propRender("svgs", "stroke-color", StrokeDemo) };
export const StrokeWidth: Story = { name: "stroke-width", render: propRender("svgs", "stroke-width", StrokeWidthDemo) };
export const StrokeOpacity: Story = { name: "stroke-opacity", render: propRender("svgs", "stroke-opacity", StrokeOpacityDemo) };
export const StrokeDasharray: Story = { name: "stroke-dasharray", render: propRender("svgs", "stroke-dasharray", StrokeDasharrayDemo) };
export const StrokeDashoffset: Story = { name: "stroke-dashoffset", render: propRender("svgs", "stroke-dashoffset", StrokeDashoffsetDemo) };
export const StrokeLinecap: Story = { name: "stroke-linecap", render: propRender("svgs", "stroke-linecap", StrokeLinecapDemo) };
export const StrokeLinejoin: Story = { name: "stroke-linejoin", render: propRender("svgs", "stroke-linejoin", StrokeLinejoinDemo) };
export const StrokeMiterlimit: Story = { name: "stroke-miterlimit", render: propRender("svgs", "stroke-miterlimit", StrokeMiterlimitDemo) };
export const ClipRule: Story = { name: "clip-rule", render: propRender("svgs", "clip-rule", ClipRuleDemo) };
export const PaintOrder: Story = { name: "paint-order", render: propRender("svgs", "paint-order", PaintOrderDemo) };
export const MarkerStart: Story = { name: "marker-start", render: propRender("svgs", "marker-start", MarkerStartDemo) };
export const MarkerMid: Story = { name: "marker-mid", render: propRender("svgs", "marker-mid", MarkerMidDemo) };
export const MarkerEnd: Story = { name: "marker-end", render: propRender("svgs", "marker-end", MarkerEndDemo) };
