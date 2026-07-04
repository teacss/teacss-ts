import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
import {
  BoxShadowBlurDemo,
  BoxShadowColorDemo,
  BoxShadowDemo,
  BoxShadowOffsetDemo,
  BoxShadowPositionDemo,
  BoxShadowSpreadDemo,
  InsetRingColorDemo,
  InsetRingDemo,
  InsetRingWidthDemo,
  InsetShadowColorDemo,
  InsetShadowDemo,
  RingColorDemo,
  RingDemo,
  RingOffsetColorDemo,
  RingOffsetDemo,
  RingWidthDemo,
  ShadowColorDemo,
  TextShadowColorDemo,
  TextShadowDemo,
} from "./ShadowDemo";

const meta = {
  title: "standard/shadows",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShadowColor: Story = standardStory("shadows", "shadow-color", ShadowColorDemo);
export const BoxShadow: Story = standardStory("shadows", "box-shadow", BoxShadowDemo);
export const BoxShadowColor: Story = standardStory("shadows", "box-shadow-color", BoxShadowColorDemo);
export const BoxShadowOffset: Story = standardStory("shadows", "box-shadow-offset", BoxShadowOffsetDemo);
export const BoxShadowBlur: Story = standardStory("shadows", "box-shadow-blur", BoxShadowBlurDemo);
export const BoxShadowSpread: Story = standardStory("shadows", "box-shadow-spread", BoxShadowSpreadDemo);
export const BoxShadowPosition: Story = standardStory("shadows", "box-shadow-position", BoxShadowPositionDemo);
export const InsetShadow: Story = standardStory("shadows", "inset-shadow", InsetShadowDemo);
export const InsetShadowColor: Story = standardStory("shadows", "inset-shadow-color", InsetShadowColorDemo);
export const Ring: Story = standardStory("shadows", "ring", RingDemo);
export const RingWidth: Story = standardStory("shadows", "ring-width", RingWidthDemo);
export const RingColor: Story = standardStory("shadows", "ring-color", RingColorDemo);
export const RingOffset: Story = standardStory("shadows", "ring-offset", RingOffsetDemo);
export const RingOffsetColor: Story = standardStory("shadows", "ring-offset-color", RingOffsetColorDemo);
export const InsetRing: Story = standardStory("shadows", "inset-ring", InsetRingDemo);
export const InsetRingWidth: Story = standardStory("shadows", "inset-ring-width", InsetRingWidthDemo);
export const InsetRingColor: Story = standardStory("shadows", "inset-ring-color", InsetRingColorDemo);
export const TextShadow: Story = standardStory("shadows", "text-shadow", TextShadowDemo);
export const TextShadowColor: Story = standardStory("shadows", "text-shadow-color", TextShadowColorDemo);
