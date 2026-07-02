import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";
import {
  FontFamilyDemo,
  FontFeatureSettingsDemo,
  FontKerningDemo,
  FontLanguageOverrideDemo,
  FontOpticalSizingDemo,
  FontPaletteDemo,
  FontSizeAdjustDemo,
  FontSizeDemo,
  FontSmoothingDemo,
  FontStretchDemo,
  FontStyleDemo,
  FontSynthesisDemo,
  FontSynthesisPositionDemo,
  FontSynthesisSmallCapsDemo,
  FontSynthesisStyleDemo,
  FontSynthesisWeightDemo,
  FontVariantAlternatesDemo,
  FontVariantCapsDemo,
  FontVariantEastAsianDemo,
  FontVariantEmojiDemo,
  FontVariantLigaturesDemo,
  FontVariantNumericDemo,
  FontVariantPositionDemo,
  FontVariationSettingsDemo,
  FontWeightDemo,
  FontWidthDemo,
} from "./FontsDemo";

const meta = {
  title: "standard/fonts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FontFamily: Story = { name: "font-family", render: propRender("fonts", "font-family", FontFamilyDemo) };
export const FontSize: Story = { name: "font-size", render: propRender("fonts", "font-size", FontSizeDemo) };
export const FontSizeAdjust: Story = { name: "font-size-adjust", render: propRender("fonts", "font-size-adjust", FontSizeAdjustDemo) };
export const FontWeight: Story = { name: "font-weight", render: propRender("fonts", "font-weight", FontWeightDemo) };
export const FontStyle: Story = { name: "font-style", render: propRender("fonts", "font-style", FontStyleDemo) };
export const FontStretch: Story = { name: "font-stretch", render: propRender("fonts", "font-stretch", FontStretchDemo) };
export const FontWidth: Story = { name: "font-width", render: propRender("fonts", "font-width", FontWidthDemo) };
export const FontSmoothing: Story = { name: "font-smoothing", render: propRender("fonts", "font-smoothing", FontSmoothingDemo) };
export const FontKerning: Story = { name: "font-kerning", render: propRender("fonts", "font-kerning", FontKerningDemo) };
export const FontOpticalSizing: Story = { name: "font-optical-sizing", render: propRender("fonts", "font-optical-sizing", FontOpticalSizingDemo) };
export const FontFeatureSettings: Story = { name: "font-feature-settings", render: propRender("fonts", "font-feature-settings", FontFeatureSettingsDemo) };
export const FontVariationSettings: Story = { name: "font-variation-settings", render: propRender("fonts", "font-variation-settings", FontVariationSettingsDemo) };
export const FontVariantNumeric: Story = { name: "font-variant-numeric", render: propRender("fonts", "font-variant-numeric", FontVariantNumericDemo) };
export const FontVariantCaps: Story = { name: "font-variant-caps", render: propRender("fonts", "font-variant-caps", FontVariantCapsDemo) };
export const FontVariantLigatures: Story = { name: "font-variant-ligatures", render: propRender("fonts", "font-variant-ligatures", FontVariantLigaturesDemo) };
export const FontVariantEastAsian: Story = { name: "font-variant-east-asian", render: propRender("fonts", "font-variant-east-asian", FontVariantEastAsianDemo) };
export const FontVariantAlternates: Story = { name: "font-variant-alternates", render: propRender("fonts", "font-variant-alternates", FontVariantAlternatesDemo) };
export const FontVariantPosition: Story = { name: "font-variant-position", render: propRender("fonts", "font-variant-position", FontVariantPositionDemo) };
export const FontVariantEmoji: Story = { name: "font-variant-emoji", render: propRender("fonts", "font-variant-emoji", FontVariantEmojiDemo) };
export const FontSynthesis: Story = { name: "font-synthesis", render: propRender("fonts", "font-synthesis", FontSynthesisDemo) };
export const FontSynthesisWeight: Story = { name: "font-synthesis-weight", render: propRender("fonts", "font-synthesis-weight", FontSynthesisWeightDemo) };
export const FontSynthesisStyle: Story = { name: "font-synthesis-style", render: propRender("fonts", "font-synthesis-style", FontSynthesisStyleDemo) };
export const FontSynthesisSmallCaps: Story = { name: "font-synthesis-small-caps", render: propRender("fonts", "font-synthesis-small-caps", FontSynthesisSmallCapsDemo) };
export const FontSynthesisPosition: Story = { name: "font-synthesis-position", render: propRender("fonts", "font-synthesis-position", FontSynthesisPositionDemo) };
export const FontLanguageOverride: Story = { name: "font-language-override", render: propRender("fonts", "font-language-override", FontLanguageOverrideDemo) };
export const FontPalette: Story = { name: "font-palette", render: propRender("fonts", "font-palette", FontPaletteDemo) };
