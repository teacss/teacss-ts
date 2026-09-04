import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

const meta = {
  title: "standard/alignments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("alignments");

export const JustifyContent: Story = story("justify-content", JustifyContentDemo);
export const JustifyItems: Story = story("justify-items", JustifyItemsDemo);
export const JustifySelf: Story = story("justify-self", JustifySelfDemo);
export const AlignContent: Story = story("align-content", AlignContentDemo);
export const AlignItems: Story = story("align-items", AlignItemsDemo);
export const AlignSelf: Story = story("align-self", AlignSelfDemo);
export const PlaceContent: Story = story("place-content", PlaceContentDemo);
export const PlaceItems: Story = story("place-items", PlaceItemsDemo);
export const PlaceSelf: Story = story("place-self", PlaceSelfDemo);
