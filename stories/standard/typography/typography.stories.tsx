import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import {
  HyphenateLimitCharsDemo,
  HyphenateLimitLastDemo,
  HyphenateLimitLinesDemo,
  HyphenateLimitZoneDemo,
  LinePaddingDemo,
  RubyAlignDemo,
  RubyMergeDemo,
  RubyOverhangDemo,
  RubyPositionDemo,
  TextAlignAllDemo,
  TextAutospaceDemo,
  TextGroupAlignDemo,
  TextSpacingDemo,
  TextSpacingTrimDemo,
  UnicodeBidiDemo,
  WhiteSpaceTrimDemo,
  WordSpaceTransformDemo,
  WrapAfterDemo,
  WrapBeforeDemo,
  WrapInsideDemo,
} from "./ExtendedTypographyDemo";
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
const story = standardStories("typography");

export const TextAlign: Story = story("text-align", TextAlignDemo);
export const TextAlignLast: Story = story("text-align-last", TextAlignLastDemo);
export const TextAlignAll: Story = story("text-align-all", TextAlignAllDemo);
export const TextGroupAlign: Story = story("text-group-align", TextGroupAlignDemo);
export const TextJustify: Story = story("text-justify", TextJustifyDemo);
export const TextIndent: Story = story("text-indent", TextIndentDemo);
export const LineHeight: Story = story("line-height", LineHeightDemo);
export const InitialLetter: Story = story("initial-letter", InitialLetterDemo);
export const InitialLetterAlign: Story = story("initial-letter-align", InitialLetterAlignDemo);
export const InitialLetterWrap: Story = story("initial-letter-wrap", InitialLetterWrapDemo);
export const TextBoxTrim: Story = story("text-box-trim", TextBoxTrimDemo);
export const TextBoxEdge: Story = story("text-box-edge", TextBoxEdgeDemo);
export const TextWrap: Story = story("text-wrap", TextWrapDemo);
export const TextWrapMode: Story = story("text-wrap-mode", TextWrapModeDemo);
export const TextWrapStyle: Story = story("text-wrap-style", TextWrapStyleDemo);
export const WhiteSpace: Story = story("white-space", WhiteSpaceDemo);
export const WhiteSpaceCollapse: Story = story("white-space-collapse", WhiteSpaceCollapseDemo);
export const WhiteSpaceTrim: Story = story("white-space-trim", WhiteSpaceTrimDemo);
export const WrapBefore: Story = story("wrap-before", WrapBeforeDemo);
export const WrapAfter: Story = story("wrap-after", WrapAfterDemo);
export const WrapInside: Story = story("wrap-inside", WrapInsideDemo);
export const LineBreak: Story = story("line-break", LineBreakDemo);
export const OverflowWrap: Story = story("overflow-wrap", OverflowWrapDemo);
export const WordBreak: Story = story("word-break", WordBreakDemo);
export const TextColor: Story = story("text-color", TextColorDemo);
export const TextTransform: Story = story("text-transform", TextTransformDemo);
export const TextAutospace: Story = story("text-autospace", TextAutospaceDemo);
export const TextSpacing: Story = story("text-spacing", TextSpacingDemo);
export const TextSpacingTrim: Story = story("text-spacing-trim", TextSpacingTrimDemo);
export const LetterSpacing: Story = story("letter-spacing", LetterSpacingDemo);
export const WordSpacing: Story = story("word-spacing", WordSpacingDemo);
export const WordSpaceTransform: Story = story("word-space-transform", WordSpaceTransformDemo);
export const TabSize: Story = story("tab-size", TabSizeDemo);
export const Hyphens: Story = story("hyphens", HyphensDemo);
export const HyphenateCharacter: Story = story("hyphenate-character", HyphenateCharacterDemo);
export const HyphenateLimitZone: Story = story("hyphenate-limit-zone", HyphenateLimitZoneDemo);
export const HyphenateLimitChars: Story = story("hyphenate-limit-chars", HyphenateLimitCharsDemo);
export const HyphenateLimitLines: Story = story("hyphenate-limit-lines", HyphenateLimitLinesDemo);
export const HyphenateLimitLast: Story = story("hyphenate-limit-last", HyphenateLimitLastDemo);
export const VerticalAlign: Story = story("vertical-align", VerticalAlignDemo);
export const LineGrid: Story = story("line-grid", LineGridDemo);
export const LineSnap: Story = story("line-snap", LineSnapDemo);
export const LineFitEdge: Story = story("line-fit-edge", LineFitEdgeDemo);
export const LinePadding: Story = story("line-padding", LinePaddingDemo);
export const LineHeightStep: Story = story("line-height-step", LineHeightStepDemo);
export const BoxSnap: Story = story("box-snap", BoxSnapDemo);
export const BaselineSource: Story = story("baseline-source", BaselineSourceDemo);
export const BaselineShift: Story = story("baseline-shift", BaselineShiftDemo);
export const DominantBaseline: Story = story("dominant-baseline", DominantBaselineDemo);
export const AlignmentBaseline: Story = story("alignment-baseline", AlignmentBaselineDemo);
export const BlockStep: Story = story("block-step", BlockStepDemo);
export const BlockStepSize: Story = story("block-step-size", BlockStepSizeDemo);
export const BlockStepInsert: Story = story("block-step-insert", BlockStepInsertDemo);
export const BlockStepAlign: Story = story("block-step-align", BlockStepAlignDemo);
export const BlockStepRound: Story = story("block-step-round", BlockStepRoundDemo);
export const InlineSizing: Story = story("inline-sizing", InlineSizingDemo);
export const WritingMode: Story = story("writing-mode", WritingModeDemo);
export const Direction: Story = story("direction", DirectionDemo);
export const UnicodeBidi: Story = story("unicode-bidi", UnicodeBidiDemo);
export const TextOrientation: Story = story("text-orientation", TextOrientationDemo);
export const TextCombineUpright: Story = story("text-combine-upright", TextCombineUprightDemo);
export const RubyPosition: Story = story("ruby-position", RubyPositionDemo);
export const RubyAlign: Story = story("ruby-align", RubyAlignDemo);
export const RubyMerge: Story = story("ruby-merge", RubyMergeDemo);
export const RubyOverhang: Story = story("ruby-overhang", RubyOverhangDemo);
