import type { Meta, StoryObj } from "@storybook/react";
import { InsetDemo } from "../_shared/PositioningContextDemos";
import { standardStory } from "../_vocab/standardStory";
import { MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

const meta = {
  title: "standard/spacing",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padding: Story = standardStory("spacing", "padding", PaddingDemo);
export const Margin: Story = standardStory("spacing", "margin", MarginDemo);
export const Inset: Story = standardStory("spacing", "inset", InsetDemo);
export const Space: Story = standardStory("spacing", "space", SpaceDemo);
