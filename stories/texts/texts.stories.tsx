import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  TextAlignDemo,
  TextAlignLastDemo,
  TextColorDemo,
  TextDecorationColorDemo,
  TextDecorationLineDemo,
  TextDecorationStyleDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisStyleDemo,
  TextIndentDemo,
  TextOrientationDemo,
  TextOverflowDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextTransformDemo,
  TextUnderlineOffsetDemo,
  TextWrapDemo,
} from "./TextsDemo";

const meta = {
  title: "rules/texts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = { name: "text-align", render: propRender("texts", "text-align", TextAlignDemo) };
export const TextTransform: Story = { name: "text-transform", render: propRender("texts", "text-transform", TextTransformDemo) };
export const TextWrap: Story = { name: "text-wrap", render: propRender("texts", "text-wrap", TextWrapDemo) };
export const TextOrientation: Story = { name: "text-orientation", render: propRender("texts", "text-orientation", TextOrientationDemo) };
export const TextOverflow: Story = { name: "text-overflow", render: propRender("texts", "text-overflow", TextOverflowDemo) };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("texts", "text-align-last", TextAlignLastDemo) };
export const TextColor: Story = { name: "text-color", render: propRender("texts", "text-color", TextColorDemo) };
export const TextIndent: Story = { name: "text-indent", render: propRender("texts", "text-indent", TextIndentDemo) };
export const TextDecorationLine: Story = { name: "text-decoration-line", render: propRender("texts", "text-decoration-line", TextDecorationLineDemo) };
export const TextDecorationStyle: Story = { name: "text-decoration-style", render: propRender("texts", "text-decoration-style", TextDecorationStyleDemo) };
export const TextDecorationColor: Story = { name: "text-decoration-color", render: propRender("texts", "text-decoration-color", TextDecorationColorDemo) };
export const TextDecorationThickness: Story = { name: "text-decoration-thickness", render: propRender("texts", "text-decoration-thickness", TextDecorationThicknessDemo) };
export const TextUnderlineOffset: Story = { name: "text-underline-offset", render: propRender("texts", "text-underline-offset", TextUnderlineOffsetDemo) };
export const TextEmphasisStyle: Story = { name: "text-emphasis-style", render: propRender("texts", "text-emphasis-style", TextEmphasisStyleDemo) };
export const TextEmphasisPosition: Story = { name: "text-emphasis-position", render: propRender("texts", "text-emphasis-position", TextEmphasisPositionDemo) };
export const TextEmphasisColor: Story = { name: "text-emphasis-color", render: propRender("texts", "text-emphasis-color", TextEmphasisColorDemo) };
export const TextEmphasis: Story = { name: "text-emphasis", render: propRender("texts", "text-emphasis", TextEmphasisDemo) };
export const TextStrokeWidth: Story = { name: "text-stroke-width", render: propRender("texts", "text-stroke-width", TextStrokeWidthDemo) };
export const TextStrokeColor: Story = { name: "text-stroke-color", render: propRender("texts", "text-stroke-color", TextStrokeColorDemo) };
export const TextStroke: Story = { name: "text-stroke", render: propRender("texts", "text-stroke", TextStrokeDemo) };
