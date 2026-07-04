import type { Meta, StoryObj } from "@storybook/react";
import { standardStory } from "../_vocab/standardStory";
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

export const FontFamily: Story = standardStory("fonts", "font-family", FontFamilyDemo);
export const FontSize: Story = standardStory("fonts", "font-size", FontSizeDemo);
export const FontSizeAdjust: Story = standardStory("fonts", "font-size-adjust", FontSizeAdjustDemo);
export const FontWeight: Story = standardStory("fonts", "font-weight", FontWeightDemo);
export const FontStyle: Story = standardStory("fonts", "font-style", FontStyleDemo);
export const FontStretch: Story = standardStory("fonts", "font-stretch", FontStretchDemo);
export const FontWidth: Story = standardStory("fonts", "font-width", FontWidthDemo);
export const FontSmoothing: Story = standardStory("fonts", "font-smoothing", FontSmoothingDemo);
export const FontKerning: Story = standardStory("fonts", "font-kerning", FontKerningDemo);
export const FontOpticalSizing: Story = standardStory("fonts", "font-optical-sizing", FontOpticalSizingDemo);
export const FontFeatureSettings: Story = standardStory("fonts", "font-feature-settings", FontFeatureSettingsDemo);
export const FontVariationSettings: Story = standardStory("fonts", "font-variation-settings", FontVariationSettingsDemo);
export const FontVariantNumeric: Story = standardStory("fonts", "font-variant-numeric", FontVariantNumericDemo);
export const FontVariantCaps: Story = standardStory("fonts", "font-variant-caps", FontVariantCapsDemo);
export const FontVariantLigatures: Story = standardStory("fonts", "font-variant-ligatures", FontVariantLigaturesDemo);
export const FontVariantEastAsian: Story = standardStory("fonts", "font-variant-east-asian", FontVariantEastAsianDemo);
export const FontVariantAlternates: Story = standardStory("fonts", "font-variant-alternates", FontVariantAlternatesDemo);
export const FontVariantPosition: Story = standardStory("fonts", "font-variant-position", FontVariantPositionDemo);
export const FontVariantEmoji: Story = standardStory("fonts", "font-variant-emoji", FontVariantEmojiDemo);
export const FontSynthesis: Story = standardStory("fonts", "font-synthesis", FontSynthesisDemo);
export const FontSynthesisWeight: Story = standardStory("fonts", "font-synthesis-weight", FontSynthesisWeightDemo);
export const FontSynthesisStyle: Story = standardStory("fonts", "font-synthesis-style", FontSynthesisStyleDemo);
export const FontSynthesisSmallCaps: Story = standardStory("fonts", "font-synthesis-small-caps", FontSynthesisSmallCapsDemo);
export const FontSynthesisPosition: Story = standardStory("fonts", "font-synthesis-position", FontSynthesisPositionDemo);
export const FontLanguageOverride: Story = standardStory("fonts", "font-language-override", FontLanguageOverrideDemo);
export const FontPalette: Story = standardStory("fonts", "font-palette", FontPaletteDemo);
