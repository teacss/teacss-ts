import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TextColorDemo, TextTransformDemo } from "../text/TextDemo";
import { HangingPunctuationDemo, LetterSpacingDemo, TabSizeDemo, WordSpacingDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/characters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextColor: Story = { name: "text-color", render: propRender("characters", "text-color", TextColorDemo) };
export const TextTransform: Story = { name: "text-transform", render: propRender("characters", "text-transform", TextTransformDemo) };
export const TextAutospace: Story = { name: "text-autospace", render: propRender("characters", "text-autospace") };
export const TextSpacing: Story = { name: "text-spacing", render: propRender("characters", "text-spacing") };
export const TextSpacingTrim: Story = { name: "text-spacing-trim", render: propRender("characters", "text-spacing-trim") };
export const LetterSpacing: Story = { name: "letter-spacing", render: propRender("characters", "letter-spacing", LetterSpacingDemo) };
export const WordSpacing: Story = { name: "word-spacing", render: propRender("characters", "word-spacing", WordSpacingDemo) };
export const WordSpaceTransform: Story = { name: "word-space-transform", render: propRender("characters", "word-space-transform") };
export const TabSize: Story = { name: "tab-size", render: propRender("characters", "tab-size", TabSizeDemo) };
export const HangingPunctuation: Story = { name: "hanging-punctuation", render: propRender("characters", "hanging-punctuation", HangingPunctuationDemo) };
