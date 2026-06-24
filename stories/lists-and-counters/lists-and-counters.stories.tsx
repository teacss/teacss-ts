import type { Meta, StoryObj } from "@storybook/react";
import { ContentDemo, CounterIncrementDemo, CounterResetDemo, CounterSetDemo, ListImageDemo, ListStylePositionDemo, ListStyleTypeDemo } from "../typography/TypographyDemo";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "rules/lists-and-counters",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ListStylePosition: Story = { name: "list-style-position", render: propRender("lists-and-counters", "list-style-position", ListStylePositionDemo) };
export const ListStyleType: Story = { name: "list-style-type", render: propRender("lists-and-counters", "list-style-type", ListStyleTypeDemo) };
export const ListImage: Story = { name: "list-style-image", render: propRender("lists-and-counters", "list-style-image", ListImageDemo) };
export const CounterIncrement: Story = { name: "counter-increment", render: propRender("lists-and-counters", "counter-increment", CounterIncrementDemo) };
export const CounterReset: Story = { name: "counter-reset", render: propRender("lists-and-counters", "counter-reset", CounterResetDemo) };
export const CounterSet: Story = { name: "counter-set", render: propRender("lists-and-counters", "counter-set", CounterSetDemo) };
export const Content: Story = { name: "content", render: propRender("lists-and-counters", "content", ContentDemo) };
