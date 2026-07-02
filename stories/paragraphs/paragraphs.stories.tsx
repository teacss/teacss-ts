import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { TextAlignDemo, TextAlignLastDemo, TextIndentDemo, TextJustifyDemo } from "../text/TextDemo";
import { InitialLetterAlignDemo, InitialLetterDemo, InitialLetterWrapDemo, LineHeightDemo } from "../typography/TypographyDemo";

const meta = {
  title: "standard/paragraphs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = { name: "text-align", render: propRender("paragraphs", "text-align", TextAlignDemo) };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("paragraphs", "text-align-last", TextAlignLastDemo) };
export const TextAlignAll: Story = { name: "text-align-all", render: propRender("paragraphs", "text-align-all") };
export const TextGroupAlign: Story = { name: "text-group-align", render: propRender("paragraphs", "text-group-align") };
export const TextJustify: Story = { name: "text-justify", render: propRender("paragraphs", "text-justify", TextJustifyDemo) };
export const TextIndent: Story = { name: "text-indent", render: propRender("paragraphs", "text-indent", TextIndentDemo) };
export const LineHeight: Story = { name: "line-height", render: propRender("paragraphs", "line-height", LineHeightDemo) };
export const InitialLetter: Story = { name: "initial-letter", render: propRender("paragraphs", "initial-letter", InitialLetterDemo) };
export const InitialLetterAlign: Story = { name: "initial-letter-align", render: propRender("paragraphs", "initial-letter-align", InitialLetterAlignDemo) };
export const InitialLetterWrap: Story = { name: "initial-letter-wrap", render: propRender("paragraphs", "initial-letter-wrap", InitialLetterWrapDemo) };
