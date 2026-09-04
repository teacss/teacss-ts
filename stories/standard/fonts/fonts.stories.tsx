import type { Meta, StoryObj } from "@storybook/react";
import { standardStories } from "../_vocab/standardStory";
import "./fontFixtures.css";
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
} from "./FontsDemo";

const meta = {
  title: "standard/fonts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const story = standardStories("fonts");

export const FontFamily: Story = story("font-family", FontFamilyDemo);
export const FontSize: Story = story("font-size", FontSizeDemo);
export const FontSizeAdjust: Story = story("font-size-adjust", FontSizeAdjustDemo);
export const FontWeight: Story = story("font-weight", FontWeightDemo);
export const FontStyle: Story = story("font-style", FontStyleDemo);
export const FontStretch: Story = story("font-stretch", FontStretchDemo);
export const FontSmoothing: Story = story("font-smoothing", FontSmoothingDemo);
export const FontKerning: Story = story("font-kerning", FontKerningDemo);
export const FontOpticalSizing: Story = story("font-optical-sizing", FontOpticalSizingDemo);
export const FontFeatureSettings: Story = story("font-feature-settings", FontFeatureSettingsDemo);
export const FontVariationSettings: Story = story("font-variation-settings", FontVariationSettingsDemo);
export const FontVariantNumeric: Story = story("font-variant-numeric", FontVariantNumericDemo);
export const FontVariantCaps: Story = story("font-variant-caps", FontVariantCapsDemo);
export const FontVariantLigatures: Story = story("font-variant-ligatures", FontVariantLigaturesDemo);
export const FontVariantEastAsian: Story = story("font-variant-east-asian", FontVariantEastAsianDemo);
export const FontVariantAlternates: Story = story("font-variant-alternates", FontVariantAlternatesDemo);
export const FontVariantPosition: Story = story("font-variant-position", FontVariantPositionDemo);
export const FontVariantEmoji: Story = story("font-variant-emoji", FontVariantEmojiDemo);
export const FontSynthesisWeight: Story = story("font-synthesis-weight", FontSynthesisWeightDemo);
export const FontSynthesisStyle: Story = story("font-synthesis-style", FontSynthesisStyleDemo);
export const FontSynthesisSmallCaps: Story = story("font-synthesis-small-caps", FontSynthesisSmallCapsDemo);
export const FontLanguageOverride: Story = story("font-language-override", FontLanguageOverrideDemo);
export const FontPalette: Story = story("font-palette", FontPaletteDemo);
