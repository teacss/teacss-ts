import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { DivideColorDemo, DivideStyleDemo, DivideWidthDemo } from "../borders/BordersDemo";

const meta = standardMeta("dividers");

export default meta;
type Story = StoryObj<typeof meta>;

export const DivideWidth: Story = standardStory("dividers", "divide-width", DivideWidthDemo);
export const DivideStyle: Story = standardStory("dividers", "divide-style", DivideStyleDemo);
export const DivideColor: Story = standardStory("dividers", "divide-color", DivideColorDemo);
