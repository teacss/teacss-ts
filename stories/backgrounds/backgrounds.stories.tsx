import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import { BgConicDemo, BgFromDemo, BgLinearDemo, BgRadialDemo, BgToDemo, BgViaDemo } from "./BackgroundGradientsDemo";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

const meta = {
  title: "standard/backgrounds",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const BackgroundColor: Story = { name: "background-color", render: propRender("backgrounds", "background-color", BackgroundColorDemo) };
export const BackgroundPosition: Story = { name: "background-position", render: propRender("backgrounds", "background-position", BackgroundPositionDemo) };
export const BackgroundPositionX: Story = { name: "background-position-x", render: propRender("backgrounds", "background-position-x") };
export const BackgroundPositionY: Story = { name: "background-position-y", render: propRender("backgrounds", "background-position-y") };
export const BackgroundOrigin: Story = { name: "background-origin", render: propRender("backgrounds", "background-origin", BackgroundOriginDemo) };
export const BackgroundRepeat: Story = { name: "background-repeat", render: propRender("backgrounds", "background-repeat", BackgroundRepeatDemo) };
export const BackgroundClip: Story = { name: "background-clip", render: propRender("backgrounds", "background-clip", BackgroundClipDemo) };
export const BackgroundImage: Story = { name: "background-image", render: propRender("backgrounds", "background-image", BackgroundImageDemo) };
export const BackgroundAttachment: Story = { name: "background-attachment", render: propRender("backgrounds", "background-attachment", BackgroundAttachmentDemo) };
export const BackgroundSize: Story = { name: "background-size", render: propRender("backgrounds", "background-size", BackgroundSizeDemo) };

// gradients — one page per gradient type, then the shared color-stop + stop-position pages.
export const BgLinear: Story = { name: "bg-linear", render: propRender("backgrounds", "bg-linear", BgLinearDemo) };
export const BgRadial: Story = { name: "bg-radial", render: propRender("backgrounds", "bg-radial", BgRadialDemo) };
export const BgConic: Story = { name: "bg-conic", render: propRender("backgrounds", "bg-conic", BgConicDemo) };
export const BgFrom: Story = { name: "bg-from", render: propRender("backgrounds", "bg-from", BgFromDemo) };
export const BgVia: Story = { name: "bg-via", render: propRender("backgrounds", "bg-via", BgViaDemo) };
export const BgTo: Story = { name: "bg-to", render: propRender("backgrounds", "bg-to", BgToDemo) };
