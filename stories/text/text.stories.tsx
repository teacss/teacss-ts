import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  TextAlignDemo,
  TextAlignLastDemo,
  TextColorDemo,
  TextDecorationColorDemo,
  TextDecorationLineDemo,
  TextDecorationSkipInkDemo,
  TextDecorationStyleDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisStyleDemo,
  TextIndentDemo,
  TextJustifyDemo,
  TextOrientationDemo,
  TextOverflowDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextTransformDemo,
  TextUnderlineOffsetDemo,
  TextWrapDemo,
  TextWrapModeDemo,
  TextWrapStyleDemo,
} from "./TextDemo";

const meta = {
  title: "standard rules/text",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = { name: "text-align", render: propRender("text", "text-align", TextAlignDemo) };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("text", "text-align-last", TextAlignLastDemo) };
export const TextIndent: Story = { name: "text-indent", render: propRender("text", "text-indent", TextIndentDemo) };
export const TextTransform: Story = { name: "text-transform", render: propRender("text", "text-transform", TextTransformDemo) };
export const TextWrap: Story = { name: "text-wrap", render: propRender("text", "text-wrap", TextWrapDemo) };
export const TextWrapMode: Story = { name: "text-wrap-mode", render: propRender("text", "text-wrap-mode", TextWrapModeDemo) };
export const TextWrapStyle: Story = { name: "text-wrap-style", render: propRender("text", "text-wrap-style", TextWrapStyleDemo) };
export const TextJustify: Story = { name: "text-justify", render: propRender("text", "text-justify", TextJustifyDemo) };
export const TextOverflow: Story = { name: "text-overflow", render: propRender("text", "text-overflow", TextOverflowDemo) };
export const TextColor: Story = { name: "text-color", render: propRender("text", "text-color", TextColorDemo) };
export const TextOrientation: Story = { name: "text-orientation", render: propRender("text", "text-orientation", TextOrientationDemo) };
export const TextDecorationLine: Story = { name: "text-decoration-line", render: propRender("text", "text-decoration-line", TextDecorationLineDemo) };
export const TextDecorationStyle: Story = { name: "text-decoration-style", render: propRender("text", "text-decoration-style", TextDecorationStyleDemo) };
export const TextDecorationColor: Story = { name: "text-decoration-color", render: propRender("text", "text-decoration-color", TextDecorationColorDemo) };
export const TextDecorationThickness: Story = { name: "text-decoration-thickness", render: propRender("text", "text-decoration-thickness", TextDecorationThicknessDemo) };
export const TextUnderlineOffset: Story = { name: "text-underline-offset", render: propRender("text", "text-underline-offset", TextUnderlineOffsetDemo) };
export const TextDecorationSkipInk: Story = { name: "text-decoration-skip-ink", render: propRender("text", "text-decoration-skip-ink", TextDecorationSkipInkDemo) };
export const TextEmphasisStyle: Story = { name: "text-emphasis-style", render: propRender("text", "text-emphasis-style", TextEmphasisStyleDemo) };
export const TextEmphasisPosition: Story = { name: "text-emphasis-position", render: propRender("text", "text-emphasis-position", TextEmphasisPositionDemo) };
export const TextEmphasisColor: Story = { name: "text-emphasis-color", render: propRender("text", "text-emphasis-color", TextEmphasisColorDemo) };
export const TextEmphasis: Story = { name: "text-emphasis", render: propRender("text", "text-emphasis", TextEmphasisDemo) };
export const TextStrokeWidth: Story = { name: "text-stroke-width", render: propRender("text", "text-stroke-width", TextStrokeWidthDemo) };
export const TextStrokeColor: Story = { name: "text-stroke-color", render: propRender("text", "text-stroke-color", TextStrokeColorDemo) };
export const TextStroke: Story = { name: "text-stroke", render: propRender("text", "text-stroke", TextStrokeDemo) };
