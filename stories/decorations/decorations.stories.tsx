import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  TextDecorationColorDemo,
  TextDecorationLineDemo,
  TextDecorationSkipInkDemo,
  TextDecorationStyleDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisStyleDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextUnderlineOffsetDemo,
} from "../typography/TextDemo";

const meta = {
  title: "standard/decorations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextDecorationLine: Story = { name: "text-decoration-line", render: propRender("decorations", "text-decoration-line", TextDecorationLineDemo) };
export const TextDecorationColor: Story = { name: "text-decoration-color", render: propRender("decorations", "text-decoration-color", TextDecorationColorDemo) };
export const TextDecorationStyle: Story = { name: "text-decoration-style", render: propRender("decorations", "text-decoration-style", TextDecorationStyleDemo) };
export const TextDecorationThickness: Story = { name: "text-decoration-thickness", render: propRender("decorations", "text-decoration-thickness", TextDecorationThicknessDemo) };
export const TextDecorationInset: Story = { name: "text-decoration-inset", render: propRender("decorations", "text-decoration-inset") };
export const TextDecorationSkip: Story = { name: "text-decoration-skip", render: propRender("decorations", "text-decoration-skip") };
export const TextDecorationSkipInk: Story = { name: "text-decoration-skip-ink", render: propRender("decorations", "text-decoration-skip-ink", TextDecorationSkipInkDemo) };
export const TextDecorationSkipBox: Story = { name: "text-decoration-skip-box", render: propRender("decorations", "text-decoration-skip-box") };
export const TextDecorationSkipInset: Story = { name: "text-decoration-skip-inset", render: propRender("decorations", "text-decoration-skip-inset") };
export const TextDecorationSkipSelf: Story = { name: "text-decoration-skip-self", render: propRender("decorations", "text-decoration-skip-self") };
export const TextDecorationSkipSpaces: Story = { name: "text-decoration-skip-spaces", render: propRender("decorations", "text-decoration-skip-spaces") };
export const TextUnderlineOffset: Story = { name: "text-underline-offset", render: propRender("decorations", "text-underline-offset", TextUnderlineOffsetDemo) };
export const TextUnderlinePosition: Story = { name: "text-underline-position", render: propRender("decorations", "text-underline-position") };
export const TextEmphasis: Story = { name: "text-emphasis", render: propRender("decorations", "text-emphasis", TextEmphasisDemo) };
export const TextEmphasisStyle: Story = { name: "text-emphasis-style", render: propRender("decorations", "text-emphasis-style", TextEmphasisStyleDemo) };
export const TextEmphasisColor: Story = { name: "text-emphasis-color", render: propRender("decorations", "text-emphasis-color", TextEmphasisColorDemo) };
export const TextEmphasisPosition: Story = { name: "text-emphasis-position", render: propRender("decorations", "text-emphasis-position", TextEmphasisPositionDemo) };
export const TextEmphasisSkip: Story = { name: "text-emphasis-skip", render: propRender("decorations", "text-emphasis-skip") };
export const TextStroke: Story = { name: "text-stroke", render: propRender("decorations", "text-stroke", TextStrokeDemo) };
export const TextStrokeWidth: Story = { name: "text-stroke-width", render: propRender("decorations", "text-stroke-width", TextStrokeWidthDemo) };
export const TextStrokeColor: Story = { name: "text-stroke-color", render: propRender("decorations", "text-stroke-color", TextStrokeColorDemo) };
