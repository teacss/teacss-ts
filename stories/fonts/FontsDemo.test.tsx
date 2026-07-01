import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import {
  FontFamilyDemo,
  FontFeatureSettingsDemo,
  FontKerningDemo,
  FontOpticalSizingDemo,
  FontSizeAdjustDemo,
  FontSizeDemo,
  FontSmoothingDemo,
  FontStretchDemo,
  FontStyleDemo,
  FontSynthesisDemo,
  FontVariantAlternatesDemo,
  FontVariantCapsDemo,
  FontVariantEastAsianDemo,
  FontVariantLigaturesDemo,
  FontVariantNumericDemo,
  FontVariantPositionDemo,
  FontVariationSettingsDemo,
  FontWeightDemo,
} from "./FontsDemo";

const fontsTable = tables.fonts as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => fontsTable[property]?.map((row) => row.class) ?? [];

const fontDemos: [string, ComponentType][] = [
  ["font-style", FontStyleDemo],
  ["font-weight", FontWeightDemo],
  ["font-family", FontFamilyDemo],
  ["font-stretch", FontStretchDemo],
  ["font-size", FontSizeDemo],
  ["font-variant-numeric", FontVariantNumericDemo],
  ["font-variant-caps", FontVariantCapsDemo],
  ["font-variant-ligatures", FontVariantLigaturesDemo],
  ["font-variant-east-asian", FontVariantEastAsianDemo],
  ["font-variant-alternates", FontVariantAlternatesDemo],
  ["font-variant-position", FontVariantPositionDemo],
  ["font-smoothing", FontSmoothingDemo],
  ["font-synthesis", FontSynthesisDemo],
  ["font-feature-settings", FontFeatureSettingsDemo],
  ["font-variation-settings", FontVariationSettingsDemo],
  ["font-kerning", FontKerningDemo],
  ["font-optical-sizing", FontOpticalSizingDemo],
  ["font-size-adjust", FontSizeAdjustDemo],
];

test.each(fontDemos)("%s demo teaches every generated font token", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));

  expect(missingTokens).toEqual([]);
});

test("font demos explain scale, OpenType, and fallback behavior for beginners", () => {
  const html = renderToStaticMarkup(
    <>
      <FontSizeDemo />
      <FontVariantNumericDemo />
      <FontFeatureSettingsDemo />
      <FontSizeAdjustDemo />
    </>,
  );

  expect(html).toContain("type scale");
  expect(html).toContain("OpenType");
  expect(html).toContain("fallback");
});
