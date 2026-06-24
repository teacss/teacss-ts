import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  FontFamilyDemo,
  FontFeatureSettingsDemo,
  FontSizeDemo,
  FontSmoothingDemo,
  FontStretchDemo,
  FontStyleDemo,
  FontSynthesisDemo,
  FontVariantDemo,
  FontVariantNumericDemo,
  FontWeightDemo,
} from "./FontsDemo";

const meta = {
  title: "rules/fonts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FontStyle: Story = { name: "font-style", render: propRender("fonts", "font-style", FontStyleDemo) };
export const FontWeight: Story = { name: "font-weight", render: propRender("fonts", "font-weight", FontWeightDemo) };
export const FontFamily: Story = { name: "font-family", render: propRender("fonts", "font-family", FontFamilyDemo) };
export const FontStretch: Story = { name: "font-stretch", render: propRender("fonts", "font-stretch", FontStretchDemo) };
export const FontSize: Story = { name: "font-size", render: propRender("fonts", "font-size", FontSizeDemo) };
export const FontVariant: Story = { name: "font-variant", render: propRender("fonts", "font-variant", FontVariantDemo) };
export const FontVariantNumeric: Story = { name: "font-variant-numeric", render: propRender("fonts", "font-variant-numeric", FontVariantNumericDemo) };
export const FontSmoothing: Story = { name: "font-smoothing", render: propRender("fonts", "font-smoothing", FontSmoothingDemo) };
export const FontSynthesis: Story = { name: "font-synthesis", render: propRender("fonts", "font-synthesis", FontSynthesisDemo) };
export const FontFeatureSettings: Story = { name: "font-feature-settings", render: propRender("fonts", "font-feature-settings", FontFeatureSettingsDemo) };
