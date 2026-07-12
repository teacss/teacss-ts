import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FontFeatureSettingsDemo, FontKerningDemo, FontOpticalSizingDemo, FontSizeAdjustDemo, FontVariantNumericDemo, FontVariationSettingsDemo } from "./FontsDemo";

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
