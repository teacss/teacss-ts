import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import { InsetDemo, MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const meta = {
  title: "standard/spacing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("spacing");

export const Padding: Story = story("padding", PaddingDemo);
export const Margin: Story = story("margin", MarginDemo);
export const Space: Story = story("space", SpaceDemo);
export const Inset: Story = story("inset", InsetDemo);
