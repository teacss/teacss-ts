import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo, MarkerSideDemo, QuotesDemo, StringSetDemo } from "./CountersDemo";

const meta = {
  title: "standard/contents",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("contents");

export const Content: Story = story("content", ContentDemo);
export const Quotes: Story = story("quotes", QuotesDemo);
export const StringSet: Story = story("string-set", StringSetDemo);
export const ListStyleType: Story = story("list-style-type", ListStyleTypeDemo);
export const ListStylePosition: Story = story("list-style-position", ListStylePositionDemo);
export const ListStyleImage: Story = story("list-style-image", ListImageDemo);
export const MarkerSide: Story = story("marker-side", MarkerSideDemo);
export const CounterIncrement: Story = story("counter-increment", CounterIncrementDemo);
export const CounterReset: Story = story("counter-reset", CounterResetDemo);
export const CounterSet: Story = story("counter-set", CounterSetDemo);
