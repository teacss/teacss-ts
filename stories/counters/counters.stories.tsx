import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BookmarkLabelDemo, BookmarkLevelDemo, BookmarkStateDemo, ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, FootnoteDisplayDemo, FootnotePolicyDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, RunningDemo, StringSetDemo } from "./CountersDemo";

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
export const StringSet: Story = { name: "string-set", render: propRender("counters", "string-set", StringSetDemo) };
export const BookmarkLevel: Story = { name: "bookmark-level", render: propRender("counters", "bookmark-level", BookmarkLevelDemo) };
export const BookmarkLabel: Story = { name: "bookmark-label", render: propRender("counters", "bookmark-label", BookmarkLabelDemo) };
export const BookmarkState: Story = { name: "bookmark-state", render: propRender("counters", "bookmark-state", BookmarkStateDemo) };
export const Running: Story = { name: "running", render: propRender("counters", "running", RunningDemo) };
export const FootnoteDisplay: Story = { name: "footnote-display", render: propRender("counters", "footnote-display", FootnoteDisplayDemo) };
export const FootnotePolicy: Story = { name: "footnote-policy", render: propRender("counters", "footnote-policy", FootnotePolicyDemo) };
