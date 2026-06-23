import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  BgConicAtDemo,
  BgFromPositionDemo,
  BgLinearToDemo,
  BgRadialAtDemo,
  BgToPositionDemo,
  BgViaPositionDemo,
  GradientDemo,
  GradientStopsDemo,
} from "./BackgroundGradientsDemo";

const meta = {
  title: "rules/background-gradients",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gradient: Story = { name: "gradient", render: propRender("background-gradients", "gradient", GradientDemo) };
export const GradientStops: Story = { name: "gradient-stops", render: propRender("background-gradients", "gradient-stops", GradientStopsDemo) };
export const BgLinearTo: Story = { name: "bg-linear-to", render: propRender("background-gradients", "bg-linear-to", BgLinearToDemo) };
export const BgRadialAt: Story = { name: "bg-radial-at", render: propRender("background-gradients", "bg-radial-at", BgRadialAtDemo) };
export const BgConicAt: Story = { name: "bg-conic-at", render: propRender("background-gradients", "bg-conic-at", BgConicAtDemo) };
export const BgFromPosition: Story = { name: "bg-from-position", render: propRender("background-gradients", "bg-from-position", BgFromPositionDemo) };
export const BgViaPosition: Story = { name: "bg-via-position", render: propRender("background-gradients", "bg-via-position", BgViaPositionDemo) };
export const BgToPosition: Story = { name: "bg-to-position", render: propRender("background-gradients", "bg-to-position", BgToPositionDemo) };
