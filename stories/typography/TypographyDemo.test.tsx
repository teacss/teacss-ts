import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { HyphenateLimitZoneDemo, TextAlignAllDemo } from "./ExtendedTypographyDemo";
import { DominantBaselineDemo, LineFitEdgeDemo, LineGridDemo, VerticalAlignDemo, WhiteSpaceDemo } from "./TypographyDemo";

describe("typography demos", () => {
  it("styles text measures and sample layout with TeaCSS classes", () => {
    const html = renderToStaticMarkup(<WhiteSpaceDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("white-space:nowrap overflow:hidden w:[180px] max-w:full")).toEqual(true);
    expect(html.includes("d:flex flex-wrap:wrap gap:2x align-items:start gap:3x")).toEqual(true);
    expect(html.includes('class="min-w:0 max-w:full"><div class="d:flex flex-wrap:wrap')).toEqual(true);
  });

  it("styles rhythm samples with inspectable TeaCSS background utilities", () => {
    const html = renderToStaticMarkup(<LineGridDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("bg-image:[linear-gradient(to_bottom,transparent_23px,color-mix(in_oklab,currentColor_24%,transparent)_24px)]")).toEqual(true);
    expect(html.includes("bg-size:[100%_24px]")).toEqual(true);
  });

  it("keeps baseline target properties free from inline typography overrides", () => {
    const verticalAlignHtml = renderToStaticMarkup(<VerticalAlignDemo />);
    const svgBaselineHtml = renderToStaticMarkup(<DominantBaselineDemo />);

    expect(verticalAlignHtml.includes('style="')).toEqual(false);
    expect(verticalAlignHtml.includes("vertical-align:super d:inline-block bg-color:[#0f766e]")).toEqual(true);
    expect(svgBaselineHtml.includes('style="')).toEqual(false);
    expect(svgBaselineHtml.includes("dominant-baseline:central font-size:[28px] fill-color:current font-weight:7x")).toEqual(true);
  });

  it("keeps the default measure when a sample only adds static decoration", () => {
    const html = renderToStaticMarkup(<LineFitEdgeDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("line-fit-edge:leading w:[380px] border-width:1 border-style:solid border-color:current max-w:full")).toEqual(true);
  });

  it("renders extended typography widths as responsive TeaCSS utilities", () => {
    const alignmentHtml = renderToStaticMarkup(<TextAlignAllDemo />);
    const hyphenationHtml = renderToStaticMarkup(<HyphenateLimitZoneDemo />);

    expect(alignmentHtml.includes('style="')).toEqual(false);
    expect(alignmentHtml.includes("text-align-all:center w:[240px]")).toEqual(true);
    expect(hyphenationHtml.includes('style="')).toEqual(false);
    expect(hyphenationHtml.includes("hyphenate-limit-zone:25% w:[150px]")).toEqual(true);
  });
});
