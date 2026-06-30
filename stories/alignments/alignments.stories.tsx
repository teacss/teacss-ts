import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

const meta = {
  title: "standard rules/alignments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const JustifyContent: Story = { name: "justify-content", render: propRender("alignments", "justify-content", JustifyContentDemo) };
export const JustifyItems: Story = { name: "justify-items", render: propRender("alignments", "justify-items", JustifyItemsDemo) };
export const JustifySelf: Story = { name: "justify-self", render: propRender("alignments", "justify-self", JustifySelfDemo) };
export const AlignContent: Story = { name: "align-content", render: propRender("alignments", "align-content", AlignContentDemo) };
export const AlignItems: Story = { name: "align-items", render: propRender("alignments", "align-items", AlignItemsDemo) };
export const AlignSelf: Story = { name: "align-self", render: propRender("alignments", "align-self", AlignSelfDemo) };
export const PlaceContent: Story = { name: "place-content", render: propRender("alignments", "place-content", PlaceContentDemo) };
export const PlaceItems: Story = { name: "place-items", render: propRender("alignments", "place-items", PlaceItemsDemo) };
export const PlaceSelf: Story = { name: "place-self", render: propRender("alignments", "place-self", PlaceSelfDemo) };
