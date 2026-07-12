import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "../_shared/LayoutContextDemos";
import { TextOverflowDemo } from "../typography/TextDemo";
import { LineClampDemo, OverflowWrapDemo } from "../typography/TypographyDemo";

describe("overflows demos", () => {
  it("organizes overflow examples and token references like spacing", () => {
    const html = renderToStaticMarkup(<OverflowDemo />);

    expect(html.includes(">Both-axis overflow</h4>")).toEqual(true);
    expect(html.includes(">Horizontal overflow with overflow-x</h4>")).toEqual(true);
    expect(html.includes(">Vertical overflow with overflow-y</h4>")).toEqual(true);
    expect(html.includes('data-overflow-sample="overflow-x:auto"')).toEqual(true);
    expect(html.includes('data-overflow-axis="inline"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-y"')).toEqual(true);
  });

  it("organizes overflow-anchor examples around anchoring states", () => {
    const html = renderToStaticMarkup(<OverflowAnchorDemo />);

    expect(html.includes(">Scroll anchoring states</h4>")).toEqual(true);
    expect(html.includes("overflow-anchor:auto")).toEqual(true);
    expect(html.includes("overflow-anchor:none")).toEqual(true);
    expect(html.includes('data-overflow-anchor-sample="overflow-anchor:auto"')).toEqual(true);
    expect(html.includes('data-overflow-anchor-state="auto"')).toEqual(true);
    expect(html.includes('data-overflow-anchor-state="none"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
  });

  it("keeps overflow-clip-margin examples and references grouped by emitted property", () => {
    const html = renderToStaticMarkup(<OverflowClipMarginDemo />);

    expect(html.includes(">Shorthand values</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Logical edges</h4>")).toEqual(true);
    expect(html.includes(">Physical edges</h4>")).toEqual(true);
    expect(html.includes('data-overflow-clip-margin-sample="overflow-m:4"')).toEqual(true);
    expect(html.includes('data-overflow-clip-margin-sample="overflow-m-a:4"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-m-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="overflow-m-a"')).toEqual(true);
    expect(html.includes("overflow-clip-margin-left + overflow-clip-margin-right")).toEqual(true);
    expect(html.includes("overflow-clip-margin-inline")).toEqual(true);
  });

  it("organizes text-overflow examples around visible inline clipping behavior", () => {
    const html = renderToStaticMarkup(<TextOverflowDemo />);

    expect(html.includes(">Ellipsis marker</h4>")).toEqual(true);
    expect(html.includes(">Flush clipping</h4>")).toEqual(true);
    expect(html.includes(">Single-line truncation</h4>")).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:ellipsis"')).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:clip"')).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:truncate"')).toEqual(true);
    expect(html.includes("text-truncate")).toEqual(false);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="text-overflow"')).toEqual(true);
  });

  it("organizes line-clamp examples around unclamped, clamped, and one-line forms", () => {
    const html = renderToStaticMarkup(<LineClampDemo />);
    const lineClampSample = html.match(/<p class="[^"]*" data-line-clamp-sample="line-clamp:3"[^>]*>/)?.[0] ?? "";
    const truncateSample = html.match(/<p class="[^"]*" data-line-clamp-sample="text-overflow:truncate"[^>]*>/)?.[0] ?? "";

    expect(html.includes(">No clamp</h4>")).toEqual(true);
    expect(html.includes(">Multi-line clamps</h4>")).toEqual(true);
    expect(html.includes(">Single-line shortcut</h4>")).toEqual(true);
    expect(html.includes('data-line-clamp-sample="line-clamp:3"')).toEqual(true);
    expect(html.includes('data-line-clamp-sample="text-overflow:truncate"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(lineClampSample.includes("max-w:[250px]")).toEqual(true);
    expect(lineClampSample.includes("style=")).toEqual(false);
    expect(truncateSample.includes("style=")).toEqual(false);
  });

  it("contains intrinsic overflow-wrap comparisons inside the sample area", () => {
    const html = renderToStaticMarkup(<OverflowWrapDemo />);

    expect(html.includes('data-min-content-comparison="overflow-wrap"')).toEqual(true);
    expect(html.includes("grid-columns:[repeat(2,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[480px]")).toEqual(true);
    expect(html.includes("min-w:0 max-w:full overflow-x:auto")).toEqual(true);
    expect(html.includes("w:min max-w:[160px]")).toEqual(true);
    expect(html.includes("grid-template-columns:repeat(2,max-content)")).toEqual(false);
  });
});
