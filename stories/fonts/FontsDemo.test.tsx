import { describe, expect, it } from "bun:test";
import { renderDemo } from "../_shared/renderDemo.testUtils";
import {
  FontFamilyDemo,
  FontFeatureSettingsDemo,
  FontKerningDemo,
  FontLanguageOverrideDemo,
  FontOpticalSizingDemo,
  FontPaletteDemo,
  FontSizeAdjustDemo,
  FontSizeDemo,
  FontStretchDemo,
  FontSynthesisSmallCapsDemo,
  FontSynthesisStyleDemo,
  FontSynthesisWeightDemo,
  FontVariantEmojiDemo,
  FontVariantNumericDemo,
  FontVariationSettingsDemo,
  FontWeightDemo,
} from "./FontsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("font theme token examples", () => {
  it("keeps the complete font-stretch range with representative endpoints", () => {
    const html = renderDemo(FontStretchDemo);

    expect(countOccurrences(html, 'data-font-sample="font-stretch:')).toEqual(9);
    expect(html.includes('data-font-sample="font-stretch:normal"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:ultra-condensed"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:ultra-expanded"')).toEqual(true);
  });

  it("separates the complete font-size scale from CSS keywords", () => {
    const html = renderDemo(FontSizeDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(countOccurrences(html, 'data-font-sample="font-size:')).toEqual(19);
    expect(html.includes(">Theme tokens</h4>")).toEqual(true);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes('data-font-sample="font-size:1x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:9x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:xx-small"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:smaller"')).toEqual(true);
  });

  it("keeps the complete font-weight scale and CSS keyword group", () => {
    const html = renderDemo(FontWeightDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(countOccurrences(html, 'data-font-sample="font-weight:')).toEqual(13);
    expect(html.includes('data-font-sample="font-weight:1x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:9x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:normal"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:bolder"')).toEqual(true);
  });

  it("keeps configured families separate from representative CSS generics", () => {
    const html = renderDemo(FontFamilyDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(countOccurrences(html, 'data-font-sample="font-family:')).toEqual(16);
    expect(html.includes('data-font-sample="font-family:sans"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:classic"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:mono"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:serif"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:fangsong"')).toEqual(true);
  });
});

describe("font settings examples", () => {
  it("uses quoted OpenType feature tags", () => {
    const html = renderDemo(FontFeatureSettingsDemo);

    expect(html.includes("font-feature:[&quot;liga&quot;_1]")).toEqual(true);
    expect(html.includes("font-feature:[&quot;smcp&quot;]")).toEqual(true);
    expect(html.includes("font-feature:[&quot;tnum&quot;]")).toEqual(true);
    expect(html.includes("font-feature:[liga_1]")).toEqual(false);
  });

  it("uses quoted variable-font axis tags", () => {
    const html = renderDemo(FontVariationSettingsDemo);

    expect(html.includes("font-variation:[&quot;wght&quot;_300]")).toEqual(true);
    expect(html.includes("font-variation:[&quot;wght&quot;_700]")).toEqual(true);
    expect(html.includes("font-variation:[&quot;opsz&quot;_48]")).toEqual(true);
    expect(html.includes("font-variation:[wght_700]")).toEqual(false);
  });

  it("distinguishes valid CSS from font-provided OpenType capabilities", () => {
    const featureHtml = renderDemo(FontFeatureSettingsDemo);
    const variationHtml = renderDemo(FontVariationSettingsDemo);

    expect(featureHtml.includes('data-support="font-gated"')).toEqual(true);
    expect(variationHtml.includes('data-support="font-gated"')).toEqual(true);
    expect(featureHtml.includes("A valid computed value can still leave the glyphs unchanged")).toEqual(true);
    expect(variationHtml.includes("A valid computed value can still leave the glyphs unchanged")).toEqual(true);
  });

  it("uses bundled test fonts and explicit support status for advanced font behavior", () => {
    const synthesisHtml = [FontSynthesisWeightDemo, FontSynthesisStyleDemo, FontSynthesisSmallCapsDemo].map(renderDemo).join("");
    const emojiHtml = renderDemo(FontVariantEmojiDemo);
    const languageHtml = renderDemo(FontLanguageOverrideDemo);
    const paletteHtml = renderDemo(FontPaletteDemo);

    expect(synthesisHtml.includes("teacss-font-fixture-synthesis")).toEqual(true);
    expect(synthesisHtml.includes('data-support-status="font-fixture"')).toEqual(true);
    expect(synthesisHtml.includes('data-support-property="font-synthesis-style"')).toEqual(true);
    expect(synthesisHtml.includes('data-support-value="oblique-only"')).toEqual(true);
    expect(emojiHtml.includes("teacss-font-fixture-emoji")).toEqual(true);
    expect(emojiHtml.includes("ℹ 🫨")).toEqual(true);
    expect(languageHtml.includes("teacss-font-fixture-srb")).toEqual(true);
    expect(languageHtml.includes('lang="ru"')).toEqual(true);
    expect(languageHtml.includes("бгдпт")).toEqual(true);
    expect(paletteHtml.includes("teacss-font-fixture-palette-glyph")).toEqual(true);
    expect(paletteHtml.includes('data-support-property="font-palette"')).toEqual(true);
  });

  it("uses a proportional font for the tabular-number comparison", () => {
    const html = renderDemo(FontVariantNumericDemo);

    expect(html.includes('data-numeric-comparison=""')).toEqual(true);
    expect(html.includes("font-variant-numeric:tabular-nums font-family:serif")).toEqual(true);
    expect(html.includes("font-variant-numeric:tabular-nums font-family:mono")).toEqual(false);
  });

  it("uses TeaCSS classes instead of inline sample styling", () => {
    const html = [FontFeatureSettingsDemo, FontVariationSettingsDemo, FontKerningDemo, FontOpticalSizingDemo, FontSizeAdjustDemo, FontVariantNumericDemo].map(renderDemo).join("");

    expect(html.includes("style=")).toEqual(false);
  });
});
