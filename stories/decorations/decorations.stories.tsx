import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import {
  TextDecorationColorDemo,
  TextDecorationInsetDemo,
  TextDecorationLineDemo,
  TextDecorationSkipBoxDemo,
  TextDecorationSkipDemo,
  TextDecorationSkipInkDemo,
  TextDecorationSkipInsetDemo,
  TextDecorationSkipSelfDemo,
  TextDecorationSkipSpacesDemo,
  TextDecorationStyleDemo,
  TextDecorationThicknessDemo,
  TextEmphasisColorDemo,
  TextEmphasisDemo,
  TextEmphasisPositionDemo,
  TextEmphasisSkipDemo,
  TextEmphasisStyleDemo,
  TextStrokeColorDemo,
  TextStrokeDemo,
  TextStrokeWidthDemo,
  TextUnderlineOffsetDemo,
  TextUnderlinePositionDemo,
} from "../typography/TextDemo";

const meta = {
  title: "standard/decorations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const TextDecorationLine: Story = standardStory("decorations", "text-decoration-line", TextDecorationLineDemo);
export const TextDecorationColor: Story = standardStory("decorations", "text-decoration-color", TextDecorationColorDemo);
export const TextDecorationStyle: Story = standardStory("decorations", "text-decoration-style", TextDecorationStyleDemo);
export const TextDecorationThickness: Story = standardStory("decorations", "text-decoration-thickness", TextDecorationThicknessDemo);
export const TextDecorationInset: Story = standardStory("decorations", "text-decoration-inset", TextDecorationInsetDemo);
export const TextDecorationSkip: Story = standardStory("decorations", "text-decoration-skip", TextDecorationSkipDemo);
export const TextDecorationSkipInk: Story = standardStory("decorations", "text-decoration-skip-ink", TextDecorationSkipInkDemo);
export const TextDecorationSkipBox: Story = standardStory("decorations", "text-decoration-skip-box", TextDecorationSkipBoxDemo);
export const TextDecorationSkipInset: Story = standardStory("decorations", "text-decoration-skip-inset", TextDecorationSkipInsetDemo);
export const TextDecorationSkipSelf: Story = standardStory("decorations", "text-decoration-skip-self", TextDecorationSkipSelfDemo);
export const TextDecorationSkipSpaces: Story = standardStory("decorations", "text-decoration-skip-spaces", TextDecorationSkipSpacesDemo);
export const TextUnderlineOffset: Story = standardStory("decorations", "text-underline-offset", TextUnderlineOffsetDemo);
export const TextUnderlinePosition: Story = standardStory("decorations", "text-underline-position", TextUnderlinePositionDemo);
export const TextEmphasis: Story = standardStory("decorations", "text-emphasis", TextEmphasisDemo);
export const TextEmphasisStyle: Story = standardStory("decorations", "text-emphasis-style", TextEmphasisStyleDemo);
export const TextEmphasisColor: Story = standardStory("decorations", "text-emphasis-color", TextEmphasisColorDemo);
export const TextEmphasisPosition: Story = standardStory("decorations", "text-emphasis-position", TextEmphasisPositionDemo);
export const TextEmphasisSkip: Story = standardStory("decorations", "text-emphasis-skip", TextEmphasisSkipDemo);
export const TextStroke: Story = standardStory("decorations", "text-stroke", TextStrokeDemo);
export const TextStrokeWidth: Story = standardStory("decorations", "text-stroke-width", TextStrokeWidthDemo);
export const TextStrokeColor: Story = standardStory("decorations", "text-stroke-color", TextStrokeColorDemo);
