import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/paragraphs",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextAlign: Story = { name: "text-align", render: propRender("paragraphs", "text-align") };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("paragraphs", "text-align-last") };
export const TextAlignAll: Story = { name: "text-align-all", render: propRender("paragraphs", "text-align-all") };
export const TextGroupAlign: Story = { name: "text-group-align", render: propRender("paragraphs", "text-group-align") };
export const TextJustify: Story = { name: "text-justify", render: propRender("paragraphs", "text-justify") };
export const TextIndent: Story = { name: "text-indent", render: propRender("paragraphs", "text-indent") };
export const LineHeight: Story = { name: "line-height", render: propRender("paragraphs", "line-height") };
export const InitialLetter: Story = { name: "initial-letter", render: propRender("paragraphs", "initial-letter") };
export const InitialLetterAlign: Story = { name: "initial-letter-align", render: propRender("paragraphs", "initial-letter-align") };
export const InitialLetterWrap: Story = { name: "initial-letter-wrap", render: propRender("paragraphs", "initial-letter-wrap") };
