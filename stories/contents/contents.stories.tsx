import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "./CountersDemo";

const meta = {
  title: "standard/contents",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Content: Story = standardStory("contents", "content", ContentDemo);
export const Quotes: Story = standardStory("contents", "quotes", QuotesDemo);
export const StringSet: Story = standardStory("contents", "string-set", StringSetDemo);
export const ListStyleType: Story = standardStory("contents", "list-style-type", ListStyleTypeDemo);
export const ListStylePosition: Story = standardStory("contents", "list-style-position", ListStylePositionDemo);
export const ListStyleImage: Story = standardStory("contents", "list-style-image", ListImageDemo);
export const MarkerSide: Story = standardStory("contents", "marker-side", MarkerSideDemo);
export const CounterIncrement: Story = standardStory("contents", "counter-increment", CounterIncrementDemo);
export const CounterReset: Story = standardStory("contents", "counter-reset", CounterResetDemo);
export const CounterSet: Story = standardStory("contents", "counter-set", CounterSetDemo);
