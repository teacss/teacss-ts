import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/contents",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Content: Story = { name: "content", render: propRender("contents", "content") };
export const Quotes: Story = { name: "quotes", render: propRender("contents", "quotes") };
export const StringSet: Story = { name: "string-set", render: propRender("contents", "string-set") };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("contents", "list-style-type") };
export const ListStylePosition: Story = { name: "list-style-position", render: propRender("contents", "list-style-position") };
export const ListStyleImage: Story = { name: "list-style-image", render: propRender("contents", "list-style-image") };
export const MarkerSide: Story = { name: "marker-side", render: propRender("contents", "marker-side") };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("contents", "counter-increment") };
export const CounterReset: Story = { name: "counter-reset", render: propRender("contents", "counter-reset") };
export const CounterSet: Story = { name: "counter-set", render: propRender("contents", "counter-set") };
