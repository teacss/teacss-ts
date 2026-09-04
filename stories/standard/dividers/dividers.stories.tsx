import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { DivideColorDemo, DivideStyleDemo, DivideWidthDemo } from "../borders/BordersDemo";

const meta = {
  title: "standard/dividers",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("dividers");

export const DivideWidth: Story = story("divide-width", DivideWidthDemo);
export const DivideStyle: Story = story("divide-style", DivideStyleDemo);
export const DivideColor: Story = story("divide-color", DivideColorDemo);
