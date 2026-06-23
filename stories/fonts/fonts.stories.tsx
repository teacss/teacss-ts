import type { Meta, StoryObj } from "@storybook/react";
import { demoRender, propRender } from "../_vocab/vocabRender";
import { FontsDemo } from "./FontsDemo";

const meta = {
  title: "rules/fonts",
  component: FontsDemo,
} satisfies Meta<typeof FontsDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Demo: Story = { name: "demo", render: demoRender(FontsDemo) };
export const FontStyle: Story = { name: "font-style", render: propRender("fonts", "font-style") };
export const FontWeight: Story = { name: "font-weight", render: propRender("fonts", "font-weight") };
export const FontFamily: Story = { name: "font-family", render: propRender("fonts", "font-family") };
export const FontStretch: Story = { name: "font-stretch", render: propRender("fonts", "font-stretch") };
export const FontSize: Story = { name: "font-size", render: propRender("fonts", "font-size") };
export const FontVariantNumeric: Story = { name: "font-variant-numeric", render: propRender("fonts", "font-variant-numeric") };
export const FontSmoothing: Story = { name: "font-smoothing", render: propRender("fonts", "font-smoothing") };
export const FontSynthesis: Story = { name: "font-synthesis", render: propRender("fonts", "font-synthesis") };
export const FontFeatureSettings: Story = { name: "font-feature-settings", render: propRender("fonts", "font-feature-settings") };
