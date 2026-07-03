import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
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

const fontsTable = tables.fonts as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => fontsTable[property]?.map((row) => row.class) ?? [];
const dataTokenMarkup = (token: string) => `data-token="${token.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`;

const fontDemos: [string, ComponentType][] = [
  ["font-style", FontStyleDemo],
  ["font-weight", FontWeightDemo],
  ["font-family", FontFamilyDemo],
  ["font-stretch", FontStretchDemo],
  ["font-width", FontWidthDemo],
  ["font-size", FontSizeDemo],
  ["font-variant-numeric", FontVariantNumericDemo],
  ["font-variant-caps", FontVariantCapsDemo],
  ["font-variant-emoji", FontVariantEmojiDemo],
  ["font-variant-ligatures", FontVariantLigaturesDemo],
  ["font-variant-east-asian", FontVariantEastAsianDemo],
  ["font-variant-alternates", FontVariantAlternatesDemo],
  ["font-variant-position", FontVariantPositionDemo],
  ["font-smoothing", FontSmoothingDemo],
  ["font-synthesis", FontSynthesisDemo],
  ["font-synthesis-weight", FontSynthesisWeightDemo],
  ["font-synthesis-style", FontSynthesisStyleDemo],
  ["font-synthesis-small-caps", FontSynthesisSmallCapsDemo],
  ["font-synthesis-position", FontSynthesisPositionDemo],
  ["font-feature-settings", FontFeatureSettingsDemo],
  ["font-variation-settings", FontVariationSettingsDemo],
  ["font-kerning", FontKerningDemo],
  ["font-optical-sizing", FontOpticalSizingDemo],
  ["font-size-adjust", FontSizeAdjustDemo],
  ["font-language-override", FontLanguageOverrideDemo],
  ["font-palette", FontPaletteDemo],
];

test.each(fontDemos)("%s demo teaches every generated font token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(dataTokenMarkup(token)));

  expect(missingTokens).toEqual([]);
});

test("font demos explain scale, OpenType, and fallback behavior for beginners", () => {
  const html = renderToStaticMarkup(
    <>
      <FontSizeDemo />
      <FontWidthDemo />
      <FontVariantNumericDemo />
      <FontVariantEmojiDemo />
      <FontFeatureSettingsDemo />
      <FontLanguageOverrideDemo />
      <FontPaletteDemo />
      <FontSizeAdjustDemo />
    </>,
  );

  expect(html).toContain("type scale");
  expect(html).toContain("CSS Fonts 4 standard");
  expect(html).toContain("OpenType");
  expect(html).toContain("language-system");
  expect(html).toContain("color font");
  expect(html).toContain("emoji presentation");
  expect(html).toContain("fallback");
});

const sampleStyles = (html: string) => [...html.matchAll(/<p\b(?=[^>]*data-font-sample=)([^>]*)>/g)].map((match) => match[1]?.match(/\sstyle="([^"]*)"/)?.[1] ?? "");

const targetStyleDemos: [string, ComponentType, string[]][] = [
  ["font-size", FontSizeDemo, ["font-size"]],
  ["font-weight", FontWeightDemo, ["font-weight"]],
  ["font-family", FontFamilyDemo, ["font-family"]],
  ["font-style", FontStyleDemo, ["font-style"]],
  ["font-stretch", FontStretchDemo, ["font-stretch"]],
  ["font-width", FontWidthDemo, ["font-width"]],
  ["font-variant-numeric", FontVariantNumericDemo, ["font-variant-numeric"]],
  ["font-smoothing", FontSmoothingDemo, ["-webkit-font-smoothing", "-moz-osx-font-smoothing"]],
  ["font-feature-settings", FontFeatureSettingsDemo, ["font-feature-settings"]],
  ["font-synthesis", FontSynthesisDemo, ["font-synthesis"]],
  ["font-synthesis-weight", FontSynthesisWeightDemo, ["font-synthesis-weight"]],
  ["font-synthesis-style", FontSynthesisStyleDemo, ["font-synthesis-style"]],
  ["font-synthesis-small-caps", FontSynthesisSmallCapsDemo, ["font-synthesis-small-caps"]],
  ["font-synthesis-position", FontSynthesisPositionDemo, ["font-synthesis-position"]],
  ["font-variant-caps", FontVariantCapsDemo, ["font-variant-caps"]],
  ["font-variant-ligatures", FontVariantLigaturesDemo, ["font-variant-ligatures"]],
  ["font-variant-east-asian", FontVariantEastAsianDemo, ["font-variant-east-asian"]],
  ["font-variant-alternates", FontVariantAlternatesDemo, ["font-variant-alternates"]],
  ["font-variant-position", FontVariantPositionDemo, ["font-variant-position"]],
  ["font-variant-emoji", FontVariantEmojiDemo, ["font-variant-emoji"]],
  ["font-variation-settings", FontVariationSettingsDemo, ["font-variation-settings"]],
  ["font-kerning", FontKerningDemo, ["font-kerning"]],
  ["font-optical-sizing", FontOpticalSizingDemo, ["font-optical-sizing"]],
  ["font-size-adjust", FontSizeAdjustDemo, ["font-size-adjust"]],
  ["font-language-override", FontLanguageOverrideDemo, ["font-language-override"]],
  ["font-palette", FontPaletteDemo, ["font-palette"]],
];

test.each(targetStyleDemos)("%s samples let TeaCSS classes own the target property", (_, Demo, forbiddenProperties) => {
  const styles = sampleStyles(renderToStaticMarkup(<Demo />));
  const offendingStyles = styles.filter((style) => forbiddenProperties.some((property) => style.includes(`${property}:`)));

  expect(offendingStyles).toEqual([]);
});

test("browser-gated font examples identify unsupported CSS Fonts references", () => {
  const html = renderToStaticMarkup(
    <>
      <FontWidthDemo />
      <FontSynthesisStyleDemo />
      <FontSynthesisPositionDemo />
    </>,
  );

  expect(html).toContain('data-support="browser-gated"');
  expect(html).toContain("font-width");
  expect(html).toContain("font-synthesis-style");
  expect(html).toContain("font-synthesis-position");
});
