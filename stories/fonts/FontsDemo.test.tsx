import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FontFamilyDemo, FontFeatureSettingsDemo, FontKerningDemo, FontOpticalSizingDemo, FontSizeAdjustDemo, FontSizeDemo, FontVariantNumericDemo, FontVariationSettingsDemo, FontWeightDemo } from "./FontsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("font theme token examples", () => {
  it("lists every font-size theme token before representative CSS keywords", () => {
    const html = renderToStaticMarkup(<FontSizeDemo />);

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
  });

  it("lists every font-weight theme token", () => {
    const html = renderToStaticMarkup(<FontWeightDemo />);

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
  });

  it("lists every configured font-family theme token", () => {
    const html = renderToStaticMarkup(<FontFamilyDemo />);

    expect(countOccurrences(html, 'data-fonts-example-row=""')).toEqual(2);
    expect(html.includes('data-font-sample="font-family:sans"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:classic"')).toEqual(true);
    expect(html.includes('data-font-sample="font-family:mono"')).toEqual(true);
  });
});

describe("font settings examples", () => {
  it("uses quoted OpenType feature tags", () => {
    const html = renderToStaticMarkup(<FontFeatureSettingsDemo />);

    expect(html.includes("font-feature:[&quot;liga&quot;_1]")).toEqual(true);
    expect(html.includes("font-feature:[&quot;smcp&quot;]")).toEqual(true);
    expect(html.includes("font-feature:[&quot;tnum&quot;]")).toEqual(true);
    expect(html.includes("font-feature:[liga_1]")).toEqual(false);
  });

  it("uses quoted variable-font axis tags", () => {
    const html = renderToStaticMarkup(<FontVariationSettingsDemo />);

    expect(html.includes("font-variation:[&quot;wght&quot;_300]")).toEqual(true);
    expect(html.includes("font-variation:[&quot;wght&quot;_700]")).toEqual(true);
    expect(html.includes("font-variation:[&quot;opsz&quot;_48]")).toEqual(true);
    expect(html.includes("font-variation:[wght_700]")).toEqual(false);
  });

  it("distinguishes valid CSS from font-provided OpenType capabilities", () => {
    const featureHtml = renderToStaticMarkup(<FontFeatureSettingsDemo />);
    const variationHtml = renderToStaticMarkup(<FontVariationSettingsDemo />);

    expect(featureHtml.includes('data-support="font-gated"')).toEqual(true);
    expect(variationHtml.includes('data-support="font-gated"')).toEqual(true);
    expect(featureHtml.includes("A valid computed value can still leave the glyphs unchanged")).toEqual(true);
    expect(variationHtml.includes("A valid computed value can still leave the glyphs unchanged")).toEqual(true);
  });

  it("uses a proportional font for the tabular-number comparison", () => {
    const html = renderToStaticMarkup(<FontVariantNumericDemo />);

    expect(html.includes('data-numeric-comparison=""')).toEqual(true);
    expect(html.includes("font-variant-numeric:tabular-nums font-family:serif")).toEqual(true);
    expect(html.includes("font-variant-numeric:tabular-nums font-family:mono")).toEqual(false);
  });

  it("uses TeaCSS classes instead of inline sample styling", () => {
    const html = [<FontFeatureSettingsDemo key="feature" />, <FontVariationSettingsDemo key="variation" />, <FontKerningDemo key="kerning" />, <FontOpticalSizingDemo key="optical" />, <FontSizeAdjustDemo key="adjust" />, <FontVariantNumericDemo key="numeric" />].map((demo) => renderToStaticMarkup(demo)).join("");

    expect(html.includes("style=")).toEqual(false);
  });
});
