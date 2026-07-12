import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FontFeatureSettingsDemo, FontVariationSettingsDemo } from "./FontsDemo";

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
});
