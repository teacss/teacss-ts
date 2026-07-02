import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  BoxShadowBlurDemo,
  BoxShadowColorDemo,
  BoxShadowDemo,
  BoxShadowOffsetDemo,
  BoxShadowPositionDemo,
  BoxShadowSpreadDemo,
  InsetRingColorDemo,
  InsetRingWidthDemo,
  InsetShadowColorDemo,
  InsetShadowDemo,
  RingColorDemo,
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

export const ShadowColor: Story = { name: "shadow-color", render: propRender("shadows", "shadow-color", ShadowColorDemo) };
export const BoxShadow: Story = { name: "box-shadow", render: propRender("shadows", "box-shadow", BoxShadowDemo) };
export const BoxShadowColor: Story = { name: "box-shadow-color", render: propRender("shadows", "box-shadow-color", BoxShadowColorDemo) };
export const BoxShadowOffset: Story = { name: "box-shadow-offset", render: propRender("shadows", "box-shadow-offset", BoxShadowOffsetDemo) };
export const BoxShadowBlur: Story = { name: "box-shadow-blur", render: propRender("shadows", "box-shadow-blur", BoxShadowBlurDemo) };
export const BoxShadowSpread: Story = { name: "box-shadow-spread", render: propRender("shadows", "box-shadow-spread", BoxShadowSpreadDemo) };
export const BoxShadowPosition: Story = { name: "box-shadow-position", render: propRender("shadows", "box-shadow-position", BoxShadowPositionDemo) };
export const InsetShadow: Story = { name: "inset-shadow", render: propRender("shadows", "inset-shadow", InsetShadowDemo) };
export const InsetShadowColor: Story = { name: "inset-shadow-color", render: propRender("shadows", "inset-shadow-color", InsetShadowColorDemo) };
export const Ring: Story = { name: "ring", render: propRender("shadows", "ring") };
export const RingWidth: Story = { name: "ring-width", render: propRender("shadows", "ring-width", RingWidthDemo) };
export const RingColor: Story = { name: "ring-color", render: propRender("shadows", "ring-color", RingColorDemo) };
export const RingOffset: Story = { name: "ring-offset", render: propRender("shadows", "ring-offset", RingOffsetDemo) };
export const RingOffsetColor: Story = { name: "ring-offset-color", render: propRender("shadows", "ring-offset-color", RingOffsetColorDemo) };
export const InsetRing: Story = { name: "inset-ring", render: propRender("shadows", "inset-ring") };
export const InsetRingWidth: Story = { name: "inset-ring-width", render: propRender("shadows", "inset-ring-width", InsetRingWidthDemo) };
export const InsetRingColor: Story = { name: "inset-ring-color", render: propRender("shadows", "inset-ring-color", InsetRingColorDemo) };
export const TextShadow: Story = { name: "text-shadow", render: propRender("shadows", "text-shadow", TextShadowDemo) };
export const TextShadowColor: Story = { name: "text-shadow-color", render: propRender("shadows", "text-shadow-color", TextShadowColorDemo) };
