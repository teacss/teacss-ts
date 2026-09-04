import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import {
  TextDecorationColorDemo,
  TextDecorationLineDemo,
  TextDecorationSkipBoxDemo,
  TextDecorationSkipInkDemo,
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
} from "./DecorationsDemo";

const meta = {
  title: "standard/decorations",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("decorations");

export const TextDecorationLine: Story = story("text-decoration-line", TextDecorationLineDemo);
export const TextDecorationColor: Story = story("text-decoration-color", TextDecorationColorDemo);
export const TextDecorationStyle: Story = story("text-decoration-style", TextDecorationStyleDemo);
export const TextDecorationThickness: Story = story("text-decoration-thickness", TextDecorationThicknessDemo);
export const TextDecorationSkipInk: Story = story("text-decoration-skip-ink", TextDecorationSkipInkDemo);
export const TextDecorationSkipBox: Story = story("text-decoration-skip-box", TextDecorationSkipBoxDemo);
export const TextDecorationSkipSelf: Story = story("text-decoration-skip-self", TextDecorationSkipSelfDemo);
export const TextDecorationSkipSpaces: Story = story("text-decoration-skip-spaces", TextDecorationSkipSpacesDemo);
export const TextUnderlineOffset: Story = story("text-underline-offset", TextUnderlineOffsetDemo);
export const TextUnderlinePosition: Story = story("text-underline-position", TextUnderlinePositionDemo);
export const TextEmphasis: Story = story("text-emphasis", TextEmphasisDemo);
export const TextEmphasisStyle: Story = story("text-emphasis-style", TextEmphasisStyleDemo);
export const TextEmphasisColor: Story = story("text-emphasis-color", TextEmphasisColorDemo);
export const TextEmphasisPosition: Story = story("text-emphasis-position", TextEmphasisPositionDemo);
export const TextEmphasisSkip: Story = story("text-emphasis-skip", TextEmphasisSkipDemo);
export const TextStroke: Story = story("text-stroke", TextStrokeDemo);
export const TextStrokeWidth: Story = story("text-stroke-width", TextStrokeWidthDemo);
export const TextStrokeColor: Story = story("text-stroke-color", TextStrokeColorDemo);
