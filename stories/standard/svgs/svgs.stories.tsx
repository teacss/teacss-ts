import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ClipRuleDemo, FillDemo, FillOpacityDemo, FillRuleDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDashoffsetDemo, StrokeDemo, StrokeLinecapDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "./SvgDemo";

const meta = {
  title: "standard/svgs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("svgs");

export const FillColor: Story = story("fill-color", FillDemo);
export const FillOpacity: Story = story("fill-opacity", FillOpacityDemo);
export const FillRule: Story = story("fill-rule", FillRuleDemo);
export const StrokeColor: Story = story("stroke-color", StrokeDemo);
export const StrokeWidth: Story = story("stroke-width", StrokeWidthDemo);
export const StrokeOpacity: Story = story("stroke-opacity", StrokeOpacityDemo);
export const StrokeDasharray: Story = story("stroke-dasharray", StrokeDasharrayDemo);
export const StrokeDashoffset: Story = story("stroke-dashoffset", StrokeDashoffsetDemo);
export const StrokeLinecap: Story = story("stroke-linecap", StrokeLinecapDemo);
export const StrokeLinejoin: Story = story("stroke-linejoin", StrokeLinejoinDemo);
export const StrokeMiterlimit: Story = story("stroke-miterlimit", StrokeMiterlimitDemo);
export const ClipRule: Story = story("clip-rule", ClipRuleDemo);
export const PaintOrder: Story = story("paint-order", PaintOrderDemo);
export const MarkerStart: Story = story("marker-start", MarkerStartDemo);
export const MarkerMid: Story = story("marker-mid", MarkerMidDemo);
export const MarkerEnd: Story = story("marker-end", MarkerEndDemo);
