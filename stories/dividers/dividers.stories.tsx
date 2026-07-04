import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import { DivideColorDemo, DivideStyleDemo, DivideWidthDemo } from "../borders/BordersDemo";

const meta = {
  title: "standard/dividers",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DivideWidth: Story = standardStory("dividers", "divide-width", DivideWidthDemo);
export const DivideStyle: Story = standardStory("dividers", "divide-style", DivideStyleDemo);
export const DivideColor: Story = standardStory("dividers", "divide-color", DivideColorDemo);
