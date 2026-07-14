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
  it("lists every font-stretch CSS keyword", () => {
    const html = renderDemo(FontStretchDemo);

    expect(html.includes('data-font-sample="font-stretch:normal"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:ultra-condensed"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:extra-condensed"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:condensed"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:semi-condensed"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:semi-expanded"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:expanded"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:extra-expanded"')).toEqual(true);
    expect(html.includes('data-font-sample="font-stretch:ultra-expanded"')).toEqual(true);
  });

  it("lists every font-size theme token before representative CSS keywords", () => {
    const html = renderDemo(FontSizeDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(html.includes(">Theme tokens</h4>")).toEqual(true);
    expect(html.includes(">CSS keywords</h4>")).toEqual(true);
    expect(html.includes('data-font-sample="font-size:1x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:2x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:3x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:4x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:5x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:6x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:7x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:8x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:9x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:xx-small"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:x-small"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:small"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:medium"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:large"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:x-large"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:xx-large"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:xxx-large"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:larger"')).toEqual(true);
    expect(html.includes('data-font-sample="font-size:smaller"')).toEqual(true);
  });

  it("lists every font-weight theme token", () => {
    const html = renderDemo(FontWeightDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(html.includes('data-font-sample="font-weight:1x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:2x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:3x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:4x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:5x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:6x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:7x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:8x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:9x"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:normal"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:bold"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:lighter"')).toEqual(true);
    expect(html.includes('data-font-sample="font-weight:bolder"')).toEqual(true);
  });

  it("lists every configured font-family theme token", () => {
    const html = renderDemo(FontFamilyDemo);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(html.includes('data-font-sample="font-family:sans"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:classic"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:mono"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:serif"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:sans-serif"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:monospace"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:cursive"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:fantasy"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:system-ui"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:ui-serif"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:ui-sans-serif"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:ui-monospace"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:ui-rounded"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:emoji"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:math"')).toEqual(true);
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
