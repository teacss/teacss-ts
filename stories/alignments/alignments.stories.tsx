import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/alignments",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const JustifyContent: Story = { name: "justify-content", render: propRender("alignments", "justify-content") };
export const JustifyItems: Story = { name: "justify-items", render: propRender("alignments", "justify-items") };
export const JustifySelf: Story = { name: "justify-self", render: propRender("alignments", "justify-self") };
export const AlignContent: Story = { name: "align-content", render: propRender("alignments", "align-content") };
export const AlignItems: Story = { name: "align-items", render: propRender("alignments", "align-items") };
export const AlignSelf: Story = { name: "align-self", render: propRender("alignments", "align-self") };
export const PlaceContent: Story = { name: "place-content", render: propRender("alignments", "place-content") };
export const PlaceItems: Story = { name: "place-items", render: propRender("alignments", "place-items") };
export const PlaceSelf: Story = { name: "place-self", render: propRender("alignments", "place-self") };
