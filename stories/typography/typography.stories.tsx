import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  DirectionDemo,
  HangingPunctuationDemo,
  HyphenateCharacterDemo,
  HyphensDemo,
  InitialLetterDemo,
  LetterSpacingDemo,
  LineBreakDemo,
  LineClampDemo,
  LineHeightDemo,
  OverflowWrapDemo,
  TabSizeDemo,
  TextCombineUprightDemo,
  VerticalAlignDemo,
  WhiteSpaceCollapseDemo,
  WhiteSpaceDemo,
  WordBreakDemo,
  WordSpacingDemo,
  WritingModeDemo,
} from "./TypographyDemo";

const meta = {
  title: "standard rules/typography",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const WhiteSpace: Story = { name: "white-space", render: propRender("typography", "white-space", WhiteSpaceDemo) };
export const WhiteSpaceCollapse: Story = { name: "white-space-collapse", render: propRender("typography", "white-space-collapse", WhiteSpaceCollapseDemo) };
export const WordBreak: Story = { name: "word-break", render: propRender("typography", "word-break", WordBreakDemo) };
export const LineBreak: Story = { name: "line-break", render: propRender("typography", "line-break", LineBreakDemo) };
export const OverflowWrap: Story = { name: "overflow-wrap", render: propRender("typography", "overflow-wrap", OverflowWrapDemo) };
export const Hyphens: Story = { name: "hyphens", render: propRender("typography", "hyphens", HyphensDemo) };
export const HyphenateCharacter: Story = { name: "hyphenate-character", render: propRender("typography", "hyphenate-character", HyphenateCharacterDemo) };
export const TabSize: Story = { name: "tab-size", render: propRender("typography", "tab-size", TabSizeDemo) };
export const LetterSpacing: Story = { name: "letter-spacing", render: propRender("typography", "letter-spacing", LetterSpacingDemo) };
export const WordSpacing: Story = { name: "word-spacing", render: propRender("typography", "word-spacing", WordSpacingDemo) };
export const LineHeight: Story = { name: "line-height", render: propRender("typography", "line-height", LineHeightDemo) };
export const LineClamp: Story = { name: "line-clamp", render: propRender("typography", "line-clamp", LineClampDemo) };
export const InitialLetter: Story = { name: "initial-letter", render: propRender("typography", "initial-letter", InitialLetterDemo) };
export const VerticalAlign: Story = { name: "vertical-align", render: propRender("typography", "vertical-align", VerticalAlignDemo) };
export const Direction: Story = { name: "direction", render: propRender("typography", "direction", DirectionDemo) };
export const WritingMode: Story = { name: "writing-mode", render: propRender("typography", "writing-mode", WritingModeDemo) };
export const TextCombineUpright: Story = { name: "text-combine-upright", render: propRender("typography", "text-combine-upright", TextCombineUprightDemo) };
export const HangingPunctuation: Story = { name: "hanging-punctuation", render: propRender("typography", "hanging-punctuation", HangingPunctuationDemo) };
