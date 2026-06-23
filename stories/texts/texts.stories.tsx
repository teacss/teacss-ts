import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { TextsDemo } from "./TextsDemo";

const meta = {
  title: "rules/texts",
  component: TextsDemo,
} satisfies Meta<typeof TextsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(TextsDemo) };
export const TextAlign: Story = { name: "text-align", render: propRender("texts", "text-align") };
export const TextTransform: Story = { name: "text-transform", render: propRender("texts", "text-transform") };
export const TextWrap: Story = { name: "text-wrap", render: propRender("texts", "text-wrap") };
export const TextOrientation: Story = { name: "text-orientation", render: propRender("texts", "text-orientation") };
export const TextOverflow: Story = { name: "text-overflow", render: propRender("texts", "text-overflow") };
export const TextAlignLast: Story = { name: "text-align-last", render: propRender("texts", "text-align-last") };
export const TextColor: Story = { name: "text-color", render: propRender("texts", "text-color") };
export const TextIndent: Story = { name: "text-indent", render: propRender("texts", "text-indent") };
export const TextDecorationLine: Story = { name: "text-decoration-line", render: propRender("texts", "text-decoration-line") };
export const TextDecorationStyle: Story = { name: "text-decoration-style", render: propRender("texts", "text-decoration-style") };
export const TextDecorationColor: Story = { name: "text-decoration-color", render: propRender("texts", "text-decoration-color") };
export const TextDecorationThickness: Story = { name: "text-decoration-thickness", render: propRender("texts", "text-decoration-thickness") };
export const TextUnderlineOffset: Story = { name: "text-underline-offset", render: propRender("texts", "text-underline-offset") };
export const TextEmphasisStyle: Story = { name: "text-emphasis-style", render: propRender("texts", "text-emphasis-style") };
export const TextEmphasisPosition: Story = { name: "text-emphasis-position", render: propRender("texts", "text-emphasis-position") };
export const TextEmphasisColor: Story = { name: "text-emphasis-color", render: propRender("texts", "text-emphasis-color") };
export const TextEmphasis: Story = { name: "text-emphasis", render: propRender("texts", "text-emphasis") };
export const TextStrokeWidth: Story = { name: "text-stroke-width", render: propRender("texts", "text-stroke-width") };
export const TextStrokeColor: Story = { name: "text-stroke-color", render: propRender("texts", "text-stroke-color") };
export const TextStroke: Story = { name: "text-stroke", render: propRender("texts", "text-stroke") };
