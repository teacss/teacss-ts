import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

const meta = {
  title: "standard/alignments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const JustifyContent: Story = standardStory("alignments", "justify-content", JustifyContentDemo);
export const JustifyItems: Story = standardStory("alignments", "justify-items", JustifyItemsDemo);
export const JustifySelf: Story = standardStory("alignments", "justify-self", JustifySelfDemo);
export const AlignContent: Story = standardStory("alignments", "align-content", AlignContentDemo);
export const AlignItems: Story = standardStory("alignments", "align-items", AlignItemsDemo);
export const AlignSelf: Story = standardStory("alignments", "align-self", AlignSelfDemo);
export const PlaceContent: Story = standardStory("alignments", "place-content", PlaceContentDemo);
export const PlaceItems: Story = standardStory("alignments", "place-items", PlaceItemsDemo);
export const PlaceSelf: Story = standardStory("alignments", "place-self", PlaceSelfDemo);
