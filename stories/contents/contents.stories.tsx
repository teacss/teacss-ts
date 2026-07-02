import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "../counters/CountersDemo";

const meta = {
  title: "standard/contents",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Content: Story = { name: "content", render: propRender("contents", "content", ContentDemo) };
export const Quotes: Story = { name: "quotes", render: propRender("contents", "quotes", QuotesDemo) };
export const StringSet: Story = { name: "string-set", render: propRender("contents", "string-set", StringSetDemo) };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("contents", "list-style-type", ListStyleTypeDemo) };
export const ListStylePosition: Story = { name: "list-style-position", render: propRender("contents", "list-style-position", ListStylePositionDemo) };
export const ListStyleImage: Story = { name: "list-style-image", render: propRender("contents", "list-style-image", ListImageDemo) };
export const MarkerSide: Story = { name: "marker-side", render: propRender("contents", "marker-side", MarkerSideDemo) };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("contents", "counter-increment", CounterIncrementDemo) };
export const CounterReset: Story = { name: "counter-reset", render: propRender("contents", "counter-reset", CounterResetDemo) };
export const CounterSet: Story = { name: "counter-set", render: propRender("contents", "counter-set", CounterSetDemo) };
