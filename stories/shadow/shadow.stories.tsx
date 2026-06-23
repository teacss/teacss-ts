import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  BoxShadowDemo,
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
  title: "rules/shadow",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BoxShadow: Story = { name: "box-shadow", render: propRender("shadow", "box-shadow", BoxShadowDemo) };
export const InsetShadow: Story = { name: "inset-shadow", render: propRender("shadow", "inset-shadow", InsetShadowDemo) };
export const TextShadow: Story = { name: "text-shadow", render: propRender("shadow", "text-shadow", TextShadowDemo) };
export const RingWidth: Story = { name: "ring-width", render: propRender("shadow", "ring-width", RingWidthDemo) };
export const InsetRingWidth: Story = { name: "inset-ring-width", render: propRender("shadow", "inset-ring-width", InsetRingWidthDemo) };
export const RingOffset: Story = { name: "ring-offset", render: propRender("shadow", "ring-offset", RingOffsetDemo) };
export const ShadowColor: Story = { name: "shadow-color", render: propRender("shadow", "shadow-color", ShadowColorDemo) };
export const InsetShadowColor: Story = { name: "inset-shadow-color", render: propRender("shadow", "inset-shadow-color", InsetShadowColorDemo) };
export const TextShadowColor: Story = { name: "text-shadow-color", render: propRender("shadow", "text-shadow-color", TextShadowColorDemo) };
export const RingColor: Story = { name: "ring-color", render: propRender("shadow", "ring-color", RingColorDemo) };
export const InsetRingColor: Story = { name: "inset-ring-color", render: propRender("shadow", "inset-ring-color", InsetRingColorDemo) };
export const RingOffsetColor: Story = { name: "ring-offset-color", render: propRender("shadow", "ring-offset-color", RingOffsetColorDemo) };
