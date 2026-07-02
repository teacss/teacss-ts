import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  AlignmentBaselineDemo,
  BaselineShiftDemo,
  BaselineSourceDemo,
  BlockStepAlignDemo,
  BlockStepDemo,
  BlockStepInsertDemo,
  BlockStepRoundDemo,
  BlockStepSizeDemo,
  BoxSnapDemo,
  DominantBaselineDemo,
  InlineSizingDemo,
  LineFitEdgeDemo,
  LineGridDemo,
  LineHeightStepDemo,
  LineSnapDemo,
  VerticalAlignDemo,
} from "../typography/TypographyDemo";

const meta = {
  title: "standard/inlineflow",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const VerticalAlign: Story = { name: "vertical-align", render: propRender("inlineflow", "vertical-align", VerticalAlignDemo) };
export const LineGrid: Story = { name: "line-grid", render: propRender("inlineflow", "line-grid", LineGridDemo) };
export const LineSnap: Story = { name: "line-snap", render: propRender("inlineflow", "line-snap", LineSnapDemo) };
export const LineFitEdge: Story = { name: "line-fit-edge", render: propRender("inlineflow", "line-fit-edge", LineFitEdgeDemo) };
export const LinePadding: Story = { name: "line-padding", render: propRender("inlineflow", "line-padding") };
export const LineHeightStep: Story = { name: "line-height-step", render: propRender("inlineflow", "line-height-step", LineHeightStepDemo) };
export const BoxSnap: Story = { name: "box-snap", render: propRender("inlineflow", "box-snap", BoxSnapDemo) };
export const BaselineSource: Story = { name: "baseline-source", render: propRender("inlineflow", "baseline-source", BaselineSourceDemo) };
export const BaselineShift: Story = { name: "baseline-shift", render: propRender("inlineflow", "baseline-shift", BaselineShiftDemo) };
export const DominantBaseline: Story = { name: "dominant-baseline", render: propRender("inlineflow", "dominant-baseline", DominantBaselineDemo) };
export const AlignmentBaseline: Story = { name: "alignment-baseline", render: propRender("inlineflow", "alignment-baseline", AlignmentBaselineDemo) };
export const BlockStep: Story = { name: "block-step", render: propRender("inlineflow", "block-step", BlockStepDemo) };
export const BlockStepSize: Story = { name: "block-step-size", render: propRender("inlineflow", "block-step-size", BlockStepSizeDemo) };
export const BlockStepInsert: Story = { name: "block-step-insert", render: propRender("inlineflow", "block-step-insert", BlockStepInsertDemo) };
export const BlockStepAlign: Story = { name: "block-step-align", render: propRender("inlineflow", "block-step-align", BlockStepAlignDemo) };
export const BlockStepRound: Story = { name: "block-step-round", render: propRender("inlineflow", "block-step-round", BlockStepRoundDemo) };
export const InlineSizing: Story = { name: "inline-sizing", render: propRender("inlineflow", "inline-sizing", InlineSizingDemo) };
