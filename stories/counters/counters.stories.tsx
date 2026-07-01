import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo } from "./CountersDemo";

const meta = {
  title: "standard/counters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ListStylePosition: Story = { name: "list-style-position", render: propRender("counters", "list-style-position", ListStylePositionDemo) };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("counters", "list-style-type", ListStyleTypeDemo) };
export const ListImage: Story = { name: "list-style-image", render: propRender("counters", "list-style-image", ListImageDemo) };
export const MarkerSide: Story = { name: "marker-side", render: propRender("counters", "marker-side", MarkerSideDemo) };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("counters", "counter-increment", CounterIncrementDemo) };
export const CounterReset: Story = { name: "counter-reset", render: propRender("counters", "counter-reset", CounterResetDemo) };
export const CounterSet: Story = { name: "counter-set", render: propRender("counters", "counter-set", CounterSetDemo) };
export const Content: Story = { name: "content", render: propRender("counters", "content", ContentDemo) };
export const Quotes: Story = { name: "quotes", render: propRender("counters", "quotes", QuotesDemo) };
