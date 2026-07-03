import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TextAlignDemo, TextAlignLastDemo, TextColorDemo, TextIndentDemo, TextJustifyDemo, TextOrientationDemo, TextTransformDemo, TextWrapDemo, TextWrapModeDemo, TextWrapStyleDemo } from "../text/TextDemo";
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
  DirectionDemo,
  DominantBaselineDemo,
  HangingPunctuationDemo,
  HyphenateCharacterDemo,
  HyphensDemo,
  InitialLetterAlignDemo,
  InitialLetterDemo,
  InitialLetterWrapDemo,
  InlineSizingDemo,
  LetterSpacingDemo,
  LineBreakDemo,
  LineFitEdgeDemo,
  LineGridDemo,
  LineHeightDemo,
  LineHeightStepDemo,
  LineSnapDemo,
  OverflowWrapDemo,
  TabSizeDemo,
  TextBoxEdgeDemo,
  TextBoxTrimDemo,
  TextCombineUprightDemo,
  VerticalAlignDemo,
  WhiteSpaceCollapseDemo,
  WhiteSpaceDemo,
  WordBreakDemo,
  WordSpacingDemo,
  WritingModeDemo,
} from "./TypographyDemo";

const meta = {
  title: "standard/typography",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = { name: "text-align", render: propRender("typography", "text-align", TextAlignDemo) };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("typography", "text-align-last", TextAlignLastDemo) };
export const TextAlignAll: Story = { name: "text-align-all", render: propRender("typography", "text-align-all") };
export const TextGroupAlign: Story = { name: "text-group-align", render: propRender("typography", "text-group-align") };
export const TextJustify: Story = { name: "text-justify", render: propRender("typography", "text-justify", TextJustifyDemo) };
export const TextIndent: Story = { name: "text-indent", render: propRender("typography", "text-indent", TextIndentDemo) };
export const LineHeight: Story = { name: "line-height", render: propRender("typography", "line-height", LineHeightDemo) };
export const InitialLetter: Story = { name: "initial-letter", render: propRender("typography", "initial-letter", InitialLetterDemo) };
export const InitialLetterAlign: Story = { name: "initial-letter-align", render: propRender("typography", "initial-letter-align", InitialLetterAlignDemo) };
export const InitialLetterWrap: Story = { name: "initial-letter-wrap", render: propRender("typography", "initial-letter-wrap", InitialLetterWrapDemo) };
export const TextBoxTrim: Story = { name: "text-box-trim", render: propRender("typography", "text-box-trim", TextBoxTrimDemo) };
export const TextBoxEdge: Story = { name: "text-box-edge", render: propRender("typography", "text-box-edge", TextBoxEdgeDemo) };
export const TextWrap: Story = { name: "text-wrap", render: propRender("typography", "text-wrap", TextWrapDemo) };
export const TextWrapMode: Story = { name: "text-wrap-mode", render: propRender("typography", "text-wrap-mode", TextWrapModeDemo) };
export const TextWrapStyle: Story = { name: "text-wrap-style", render: propRender("typography", "text-wrap-style", TextWrapStyleDemo) };
export const WhiteSpace: Story = { name: "white-space", render: propRender("typography", "white-space", WhiteSpaceDemo) };
export const WhiteSpaceCollapse: Story = { name: "white-space-collapse", render: propRender("typography", "white-space-collapse", WhiteSpaceCollapseDemo) };
export const WhiteSpaceTrim: Story = { name: "white-space-trim", render: propRender("typography", "white-space-trim") };
export const WrapBefore: Story = { name: "wrap-before", render: propRender("typography", "wrap-before") };
export const WrapAfter: Story = { name: "wrap-after", render: propRender("typography", "wrap-after") };
export const WrapInside: Story = { name: "wrap-inside", render: propRender("typography", "wrap-inside") };
export const LineBreak: Story = { name: "line-break", render: propRender("typography", "line-break", LineBreakDemo) };
export const OverflowWrap: Story = { name: "overflow-wrap", render: propRender("typography", "overflow-wrap", OverflowWrapDemo) };
export const WordBreak: Story = { name: "word-break", render: propRender("typography", "word-break", WordBreakDemo) };
export const TextColor: Story = { name: "text-color", render: propRender("typography", "text-color", TextColorDemo) };
export const TextTransform: Story = { name: "text-transform", render: propRender("typography", "text-transform", TextTransformDemo) };
export const TextAutospace: Story = { name: "text-autospace", render: propRender("typography", "text-autospace") };
export const TextSpacing: Story = { name: "text-spacing", render: propRender("typography", "text-spacing") };
export const TextSpacingTrim: Story = { name: "text-spacing-trim", render: propRender("typography", "text-spacing-trim") };
export const LetterSpacing: Story = { name: "letter-spacing", render: propRender("typography", "letter-spacing", LetterSpacingDemo) };
export const WordSpacing: Story = { name: "word-spacing", render: propRender("typography", "word-spacing", WordSpacingDemo) };
export const WordSpaceTransform: Story = { name: "word-space-transform", render: propRender("typography", "word-space-transform") };
export const TabSize: Story = { name: "tab-size", render: propRender("typography", "tab-size", TabSizeDemo) };
export const HangingPunctuation: Story = { name: "hanging-punctuation", render: propRender("typography", "hanging-punctuation", HangingPunctuationDemo) };
export const Hyphens: Story = { name: "hyphens", render: propRender("typography", "hyphens", HyphensDemo) };
export const HyphenateCharacter: Story = { name: "hyphenate-character", render: propRender("typography", "hyphenate-character", HyphenateCharacterDemo) };
export const HyphenateLimitZone: Story = { name: "hyphenate-limit-zone", render: propRender("typography", "hyphenate-limit-zone") };
export const HyphenateLimitChars: Story = { name: "hyphenate-limit-chars", render: propRender("typography", "hyphenate-limit-chars") };
export const HyphenateLimitLines: Story = { name: "hyphenate-limit-lines", render: propRender("typography", "hyphenate-limit-lines") };
export const HyphenateLimitLast: Story = { name: "hyphenate-limit-last", render: propRender("typography", "hyphenate-limit-last") };
export const VerticalAlign: Story = { name: "vertical-align", render: propRender("typography", "vertical-align", VerticalAlignDemo) };
export const LineGrid: Story = { name: "line-grid", render: propRender("typography", "line-grid", LineGridDemo) };
export const LineSnap: Story = { name: "line-snap", render: propRender("typography", "line-snap", LineSnapDemo) };
export const LineFitEdge: Story = { name: "line-fit-edge", render: propRender("typography", "line-fit-edge", LineFitEdgeDemo) };
export const LinePadding: Story = { name: "line-padding", render: propRender("typography", "line-padding") };
export const LineHeightStep: Story = { name: "line-height-step", render: propRender("typography", "line-height-step", LineHeightStepDemo) };
export const BoxSnap: Story = { name: "box-snap", render: propRender("typography", "box-snap", BoxSnapDemo) };
export const BaselineSource: Story = { name: "baseline-source", render: propRender("typography", "baseline-source", BaselineSourceDemo) };
export const BaselineShift: Story = { name: "baseline-shift", render: propRender("typography", "baseline-shift", BaselineShiftDemo) };
export const DominantBaseline: Story = { name: "dominant-baseline", render: propRender("typography", "dominant-baseline", DominantBaselineDemo) };
export const AlignmentBaseline: Story = { name: "alignment-baseline", render: propRender("typography", "alignment-baseline", AlignmentBaselineDemo) };
export const BlockStep: Story = { name: "block-step", render: propRender("typography", "block-step", BlockStepDemo) };
export const BlockStepSize: Story = { name: "block-step-size", render: propRender("typography", "block-step-size", BlockStepSizeDemo) };
export const BlockStepInsert: Story = { name: "block-step-insert", render: propRender("typography", "block-step-insert", BlockStepInsertDemo) };
export const BlockStepAlign: Story = { name: "block-step-align", render: propRender("typography", "block-step-align", BlockStepAlignDemo) };
export const BlockStepRound: Story = { name: "block-step-round", render: propRender("typography", "block-step-round", BlockStepRoundDemo) };
export const InlineSizing: Story = { name: "inline-sizing", render: propRender("typography", "inline-sizing", InlineSizingDemo) };
export const WritingMode: Story = { name: "writing-mode", render: propRender("typography", "writing-mode", WritingModeDemo) };
export const Direction: Story = { name: "direction", render: propRender("typography", "direction", DirectionDemo) };
export const UnicodeBidi: Story = { name: "unicode-bidi", render: propRender("typography", "unicode-bidi") };
export const TextOrientation: Story = { name: "text-orientation", render: propRender("typography", "text-orientation", TextOrientationDemo) };
export const TextCombineUpright: Story = { name: "text-combine-upright", render: propRender("typography", "text-combine-upright", TextCombineUprightDemo) };
export const RubyPosition: Story = { name: "ruby-position", render: propRender("typography", "ruby-position") };
export const RubyAlign: Story = { name: "ruby-align", render: propRender("typography", "ruby-align") };
export const RubyMerge: Story = { name: "ruby-merge", render: propRender("typography", "ruby-merge") };
export const RubyOverhang: Story = { name: "ruby-overhang", render: propRender("typography", "ruby-overhang") };
