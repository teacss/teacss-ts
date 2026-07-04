import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ClipRuleDemo, FillDemo, FillOpacityDemo, FillRuleDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDashoffsetDemo, StrokeDemo, StrokeLinecapDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "./SvgDemo";

const meta = {
  title: "standard/svgs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FillColor: Story = standardStory("svgs", "fill-color", FillDemo);
export const FillOpacity: Story = standardStory("svgs", "fill-opacity", FillOpacityDemo);
export const FillRule: Story = standardStory("svgs", "fill-rule", FillRuleDemo);
export const StrokeColor: Story = standardStory("svgs", "stroke-color", StrokeDemo);
export const StrokeWidth: Story = standardStory("svgs", "stroke-width", StrokeWidthDemo);
export const StrokeOpacity: Story = standardStory("svgs", "stroke-opacity", StrokeOpacityDemo);
export const StrokeDasharray: Story = standardStory("svgs", "stroke-dasharray", StrokeDasharrayDemo);
export const StrokeDashoffset: Story = standardStory("svgs", "stroke-dashoffset", StrokeDashoffsetDemo);
export const StrokeLinecap: Story = standardStory("svgs", "stroke-linecap", StrokeLinecapDemo);
export const StrokeLinejoin: Story = standardStory("svgs", "stroke-linejoin", StrokeLinejoinDemo);
export const StrokeMiterlimit: Story = standardStory("svgs", "stroke-miterlimit", StrokeMiterlimitDemo);
export const ClipRule: Story = standardStory("svgs", "clip-rule", ClipRuleDemo);
export const PaintOrder: Story = standardStory("svgs", "paint-order", PaintOrderDemo);
export const MarkerStart: Story = standardStory("svgs", "marker-start", MarkerStartDemo);
export const MarkerMid: Story = standardStory("svgs", "marker-mid", MarkerMidDemo);
export const MarkerEnd: Story = standardStory("svgs", "marker-end", MarkerEndDemo);
