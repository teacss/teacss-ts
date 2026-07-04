import type { StoryObj } from "@storybook/react";
import { standardMeta, standardStory } from "../_vocab/standardStory";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const meta = standardMeta("spacing");

export default meta;
type Story = StoryObj<typeof meta>;

export const Padding: Story = standardStory("spacing", "padding", PaddingDemo);
export const Margin: Story = standardStory("spacing", "margin", MarginDemo);
export const Space: Story = standardStory("spacing", "space", SpaceDemo);
