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
import {
  BackgroundAttachmentDemo,
  BackgroundBlendModeDemo,
  BackgroundClipDemo,
  BackgroundColorDemo,
  BackgroundImageDemo,
  BackgroundOriginDemo,
  BackgroundPositionDemo,
  BackgroundRepeatDemo,
  BackgroundSizeDemo,
} from "./BackgroundsDemo";

const meta = {
  title: "rules/backgrounds",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundColor: Story = { name: "background-color", render: propRender("backgrounds", "background-color", BackgroundColorDemo) };
export const BackgroundPosition: Story = { name: "background-position", render: propRender("backgrounds", "background-position", BackgroundPositionDemo) };
export const BackgroundOrigin: Story = { name: "background-origin", render: propRender("backgrounds", "background-origin", BackgroundOriginDemo) };
export const BackgroundRepeat: Story = { name: "background-repeat", render: propRender("backgrounds", "background-repeat", BackgroundRepeatDemo) };
export const BackgroundClip: Story = { name: "background-clip", render: propRender("backgrounds", "background-clip", BackgroundClipDemo) };
export const BackgroundImage: Story = { name: "background-image", render: propRender("backgrounds", "background-image", BackgroundImageDemo) };
export const BackgroundAttachment: Story = { name: "background-attachment", render: propRender("backgrounds", "background-attachment", BackgroundAttachmentDemo) };
export const BackgroundBlendMode: Story = { name: "background-blend-mode", render: propRender("backgrounds", "background-blend-mode", BackgroundBlendModeDemo) };
export const BackgroundSize: Story = { name: "background-size", render: propRender("backgrounds", "background-size", BackgroundSizeDemo) };

// gradients (merged in from the former background-gradients category)
export const Gradient: Story = { name: "gradient", render: propRender("backgrounds", "gradient", GradientDemo) };
export const GradientStops: Story = { name: "gradient-stops", render: propRender("backgrounds", "gradient-stops", GradientStopsDemo) };
export const BgLinearTo: Story = { name: "bg-linear-to", render: propRender("backgrounds", "bg-linear-to", BgLinearToDemo) };
export const BgRadialAt: Story = { name: "bg-radial-at", render: propRender("backgrounds", "bg-radial-at", BgRadialAtDemo) };
export const BgConicAt: Story = { name: "bg-conic-at", render: propRender("backgrounds", "bg-conic-at", BgConicAtDemo) };
export const BgFromPosition: Story = { name: "bg-from-position", render: propRender("backgrounds", "bg-from-position", BgFromPositionDemo) };
export const BgViaPosition: Story = { name: "bg-via-position", render: propRender("backgrounds", "bg-via-position", BgViaPositionDemo) };
export const BgToPosition: Story = { name: "bg-to-position", render: propRender("backgrounds", "bg-to-position", BgToPositionDemo) };
