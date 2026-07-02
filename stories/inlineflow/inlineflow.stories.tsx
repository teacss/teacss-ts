import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/inlineflow",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const VerticalAlign: Story = { name: "vertical-align", render: propRender("inlineflow", "vertical-align") };
export const LineGrid: Story = { name: "line-grid", render: propRender("inlineflow", "line-grid") };
export const LineSnap: Story = { name: "line-snap", render: propRender("inlineflow", "line-snap") };
export const LineFitEdge: Story = { name: "line-fit-edge", render: propRender("inlineflow", "line-fit-edge") };
export const LinePadding: Story = { name: "line-padding", render: propRender("inlineflow", "line-padding") };
export const LineHeightStep: Story = { name: "line-height-step", render: propRender("inlineflow", "line-height-step") };
export const BoxSnap: Story = { name: "box-snap", render: propRender("inlineflow", "box-snap") };
export const BaselineSource: Story = { name: "baseline-source", render: propRender("inlineflow", "baseline-source") };
export const BaselineShift: Story = { name: "baseline-shift", render: propRender("inlineflow", "baseline-shift") };
export const DominantBaseline: Story = { name: "dominant-baseline", render: propRender("inlineflow", "dominant-baseline") };
export const AlignmentBaseline: Story = { name: "alignment-baseline", render: propRender("inlineflow", "alignment-baseline") };
export const BlockStep: Story = { name: "block-step", render: propRender("inlineflow", "block-step") };
export const BlockStepSize: Story = { name: "block-step-size", render: propRender("inlineflow", "block-step-size") };
export const BlockStepInsert: Story = { name: "block-step-insert", render: propRender("inlineflow", "block-step-insert") };
export const BlockStepAlign: Story = { name: "block-step-align", render: propRender("inlineflow", "block-step-align") };
export const BlockStepRound: Story = { name: "block-step-round", render: propRender("inlineflow", "block-step-round") };
export const InlineSizing: Story = { name: "inline-sizing", render: propRender("inlineflow", "inline-sizing") };
