import type { Meta, StoryObj } from "@storybook/react";
import { propRender } from "../_vocab/vocabRender";

const meta = {
  title: "standard/fonts",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const FontFamily: Story = { name: "font-family", render: propRender("fonts", "font-family") };
export const FontSize: Story = { name: "font-size", render: propRender("fonts", "font-size") };
export const FontSizeAdjust: Story = { name: "font-size-adjust", render: propRender("fonts", "font-size-adjust") };
export const FontWeight: Story = { name: "font-weight", render: propRender("fonts", "font-weight") };
export const FontStyle: Story = { name: "font-style", render: propRender("fonts", "font-style") };
export const FontStretch: Story = { name: "font-stretch", render: propRender("fonts", "font-stretch") };
export const FontWidth: Story = { name: "font-width", render: propRender("fonts", "font-width") };
export const FontSmoothing: Story = { name: "font-smoothing", render: propRender("fonts", "font-smoothing") };
export const FontKerning: Story = { name: "font-kerning", render: propRender("fonts", "font-kerning") };
export const FontOpticalSizing: Story = { name: "font-optical-sizing", render: propRender("fonts", "font-optical-sizing") };
export const FontFeatureSettings: Story = { name: "font-feature-settings", render: propRender("fonts", "font-feature-settings") };
export const FontVariationSettings: Story = { name: "font-variation-settings", render: propRender("fonts", "font-variation-settings") };
export const FontVariantNumeric: Story = { name: "font-variant-numeric", render: propRender("fonts", "font-variant-numeric") };
export const FontVariantCaps: Story = { name: "font-variant-caps", render: propRender("fonts", "font-variant-caps") };
export const FontVariantLigatures: Story = { name: "font-variant-ligatures", render: propRender("fonts", "font-variant-ligatures") };
export const FontVariantEastAsian: Story = { name: "font-variant-east-asian", render: propRender("fonts", "font-variant-east-asian") };
export const FontVariantAlternates: Story = { name: "font-variant-alternates", render: propRender("fonts", "font-variant-alternates") };
export const FontVariantPosition: Story = { name: "font-variant-position", render: propRender("fonts", "font-variant-position") };
export const FontVariantEmoji: Story = { name: "font-variant-emoji", render: propRender("fonts", "font-variant-emoji") };
export const FontSynthesis: Story = { name: "font-synthesis", render: propRender("fonts", "font-synthesis") };
export const FontSynthesisWeight: Story = { name: "font-synthesis-weight", render: propRender("fonts", "font-synthesis-weight") };
export const FontSynthesisStyle: Story = { name: "font-synthesis-style", render: propRender("fonts", "font-synthesis-style") };
export const FontSynthesisSmallCaps: Story = { name: "font-synthesis-small-caps", render: propRender("fonts", "font-synthesis-small-caps") };
export const FontSynthesisPosition: Story = { name: "font-synthesis-position", render: propRender("fonts", "font-synthesis-position") };
export const FontLanguageOverride: Story = { name: "font-language-override", render: propRender("fonts", "font-language-override") };
export const FontPalette: Story = { name: "font-palette", render: propRender("fonts", "font-palette") };
