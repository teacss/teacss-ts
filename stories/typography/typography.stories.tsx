import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { TextAlignDemo, TextAlignLastDemo, TextColorDemo, TextIndentDemo, TextJustifyDemo, TextOrientationDemo, TextTransformDemo, TextWrapDemo, TextWrapModeDemo, TextWrapStyleDemo } from "./TextDemo";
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
  HyphenateLimitCharsDemo,
  HyphenateLimitLastDemo,
  HyphenateLimitLinesDemo,
  HyphenateLimitZoneDemo,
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
  LinePaddingDemo,
  LineSnapDemo,
  OverflowWrapDemo,
  RubyAlignDemo,
  RubyMergeDemo,
  RubyOverhangDemo,
  RubyPositionDemo,
  TabSizeDemo,
  TextAlignAllDemo,
  TextAutospaceDemo,
  TextBoxEdgeDemo,
  TextBoxTrimDemo,
  TextCombineUprightDemo,
  TextGroupAlignDemo,
  TextSpacingDemo,
  TextSpacingTrimDemo,
  UnicodeBidiDemo,
  VerticalAlignDemo,
  WhiteSpaceCollapseDemo,
  WhiteSpaceDemo,
  WhiteSpaceTrimDemo,
  WordBreakDemo,
  WordSpaceTransformDemo,
  WordSpacingDemo,
  WrapAfterDemo,
  WrapBeforeDemo,
  WrapInsideDemo,
  WritingModeDemo,
} from "./TypographyDemo";

const meta = {
  title: "standard/typography",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = standardStory("typography", "text-align", TextAlignDemo);
export const TextAlignLast: Story = standardStory("typography", "text-align-last", TextAlignLastDemo);
export const TextAlignAll: Story = standardStory("typography", "text-align-all", TextAlignAllDemo);
export const TextGroupAlign: Story = standardStory("typography", "text-group-align", TextGroupAlignDemo);
export const TextJustify: Story = standardStory("typography", "text-justify", TextJustifyDemo);
export const TextIndent: Story = standardStory("typography", "text-indent", TextIndentDemo);
export const LineHeight: Story = standardStory("typography", "line-height", LineHeightDemo);
export const InitialLetter: Story = standardStory("typography", "initial-letter", InitialLetterDemo);
export const InitialLetterAlign: Story = standardStory("typography", "initial-letter-align", InitialLetterAlignDemo);
export const InitialLetterWrap: Story = standardStory("typography", "initial-letter-wrap", InitialLetterWrapDemo);
export const TextBoxTrim: Story = standardStory("typography", "text-box-trim", TextBoxTrimDemo);
export const TextBoxEdge: Story = standardStory("typography", "text-box-edge", TextBoxEdgeDemo);
export const TextWrap: Story = standardStory("typography", "text-wrap", TextWrapDemo);
export const TextWrapMode: Story = standardStory("typography", "text-wrap-mode", TextWrapModeDemo);
export const TextWrapStyle: Story = standardStory("typography", "text-wrap-style", TextWrapStyleDemo);
export const WhiteSpace: Story = standardStory("typography", "white-space", WhiteSpaceDemo);
export const WhiteSpaceCollapse: Story = standardStory("typography", "white-space-collapse", WhiteSpaceCollapseDemo);
export const WhiteSpaceTrim: Story = standardStory("typography", "white-space-trim", WhiteSpaceTrimDemo);
export const WrapBefore: Story = standardStory("typography", "wrap-before", WrapBeforeDemo);
export const WrapAfter: Story = standardStory("typography", "wrap-after", WrapAfterDemo);
export const WrapInside: Story = standardStory("typography", "wrap-inside", WrapInsideDemo);
export const LineBreak: Story = standardStory("typography", "line-break", LineBreakDemo);
export const OverflowWrap: Story = standardStory("typography", "overflow-wrap", OverflowWrapDemo);
export const WordBreak: Story = standardStory("typography", "word-break", WordBreakDemo);
export const TextColor: Story = standardStory("typography", "text-color", TextColorDemo);
export const TextTransform: Story = standardStory("typography", "text-transform", TextTransformDemo);
export const TextAutospace: Story = standardStory("typography", "text-autospace", TextAutospaceDemo);
export const TextSpacing: Story = standardStory("typography", "text-spacing", TextSpacingDemo);
export const TextSpacingTrim: Story = standardStory("typography", "text-spacing-trim", TextSpacingTrimDemo);
export const LetterSpacing: Story = standardStory("typography", "letter-spacing", LetterSpacingDemo);
export const WordSpacing: Story = standardStory("typography", "word-spacing", WordSpacingDemo);
export const WordSpaceTransform: Story = standardStory("typography", "word-space-transform", WordSpaceTransformDemo);
export const TabSize: Story = standardStory("typography", "tab-size", TabSizeDemo);
export const HangingPunctuation: Story = standardStory("typography", "hanging-punctuation", HangingPunctuationDemo);
export const Hyphens: Story = standardStory("typography", "hyphens", HyphensDemo);
export const HyphenateCharacter: Story = standardStory("typography", "hyphenate-character", HyphenateCharacterDemo);
export const HyphenateLimitZone: Story = standardStory("typography", "hyphenate-limit-zone", HyphenateLimitZoneDemo);
export const HyphenateLimitChars: Story = standardStory("typography", "hyphenate-limit-chars", HyphenateLimitCharsDemo);
export const HyphenateLimitLines: Story = standardStory("typography", "hyphenate-limit-lines", HyphenateLimitLinesDemo);
export const HyphenateLimitLast: Story = standardStory("typography", "hyphenate-limit-last", HyphenateLimitLastDemo);
export const VerticalAlign: Story = standardStory("typography", "vertical-align", VerticalAlignDemo);
export const LineGrid: Story = standardStory("typography", "line-grid", LineGridDemo);
export const LineSnap: Story = standardStory("typography", "line-snap", LineSnapDemo);
export const LineFitEdge: Story = standardStory("typography", "line-fit-edge", LineFitEdgeDemo);
export const LinePadding: Story = standardStory("typography", "line-padding", LinePaddingDemo);
export const LineHeightStep: Story = standardStory("typography", "line-height-step", LineHeightStepDemo);
export const BoxSnap: Story = standardStory("typography", "box-snap", BoxSnapDemo);
export const BaselineSource: Story = standardStory("typography", "baseline-source", BaselineSourceDemo);
export const BaselineShift: Story = standardStory("typography", "baseline-shift", BaselineShiftDemo);
export const DominantBaseline: Story = standardStory("typography", "dominant-baseline", DominantBaselineDemo);
export const AlignmentBaseline: Story = standardStory("typography", "alignment-baseline", AlignmentBaselineDemo);
export const BlockStep: Story = standardStory("typography", "block-step", BlockStepDemo);
export const BlockStepSize: Story = standardStory("typography", "block-step-size", BlockStepSizeDemo);
export const BlockStepInsert: Story = standardStory("typography", "block-step-insert", BlockStepInsertDemo);
export const BlockStepAlign: Story = standardStory("typography", "block-step-align", BlockStepAlignDemo);
export const BlockStepRound: Story = standardStory("typography", "block-step-round", BlockStepRoundDemo);
export const InlineSizing: Story = standardStory("typography", "inline-sizing", InlineSizingDemo);
export const WritingMode: Story = standardStory("typography", "writing-mode", WritingModeDemo);
export const Direction: Story = standardStory("typography", "direction", DirectionDemo);
export const UnicodeBidi: Story = standardStory("typography", "unicode-bidi", UnicodeBidiDemo);
export const TextOrientation: Story = standardStory("typography", "text-orientation", TextOrientationDemo);
export const TextCombineUpright: Story = standardStory("typography", "text-combine-upright", TextCombineUprightDemo);
export const RubyPosition: Story = standardStory("typography", "ruby-position", RubyPositionDemo);
export const RubyAlign: Story = standardStory("typography", "ruby-align", RubyAlignDemo);
export const RubyMerge: Story = standardStory("typography", "ruby-merge", RubyMergeDemo);
export const RubyOverhang: Story = standardStory("typography", "ruby-overhang", RubyOverhangDemo);
