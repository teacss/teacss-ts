import { describe, expect, it } from "bun:test";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "@teacss/storybooks/standard/LayoutContextDemos";
import { renderToStaticMarkup } from "react-dom/server";
import { TextOverflowDemo } from "../typography/TextDemo";
import { LineClampDemo, OverflowWrapDemo } from "../typography/TypographyDemo";

describe("overflows demos", () => {
  it("organizes overflow examples like spacing", () => {
    const html = renderToStaticMarkup(<OverflowDemo />);

    expect(html.includes(">Both-axis overflow</h3>")).toEqual(true);
    expect(html.includes(">Horizontal overflow with overflow-x</h3>")).toEqual(true);
    expect(html.includes(">Vertical overflow with overflow-y</h3>")).toEqual(true);
    expect(html.includes('data-overflow-sample="overflow-x:auto"')).toEqual(true);
    expect(html.includes('data-overflow-axis="inline"')).toEqual(true);
  });

  it("organizes overflow-anchor examples around anchoring states", () => {
    const html = renderToStaticMarkup(<OverflowAnchorDemo />);

    expect(html.includes(">Scroll anchoring states</h3>")).toEqual(true);
    expect(html.includes("overflow-anchor:auto")).toEqual(true);
    expect(html.includes("overflow-anchor:none")).toEqual(true);
    expect(html.includes('data-overflow-anchor-sample="overflow-anchor:auto"')).toEqual(true);
    expect(html.includes('data-overflow-anchor-state="auto"')).toEqual(true);
    expect(html.includes('data-overflow-anchor-state="none"')).toEqual(true);
  });

  it("keeps overflow-clip-margin examples grouped by emitted property", () => {
    const html = renderToStaticMarkup(<OverflowClipMarginDemo />);

    expect(html.includes(">Shorthand values</h3>")).toEqual(true);
    expect(html.includes(">Axis pairs</h3>")).toEqual(true);
    expect(html.includes(">Logical edges</h3>")).toEqual(true);
    expect(html.includes(">Physical edges</h3>")).toEqual(true);
    expect(html.includes('data-overflow-clip-margin-sample="overflow-m:4"')).toEqual(true);
    expect(html.includes('data-overflow-clip-margin-sample="overflow-m-a:4"')).toEqual(true);
  });

  it("organizes text-overflow examples around visible inline clipping behavior", () => {
    const html = renderToStaticMarkup(<TextOverflowDemo />);

    expect(html.includes(">Ellipsis marker</h3>")).toEqual(true);
    expect(html.includes(">Flush clipping</h3>")).toEqual(true);
    expect(html.includes(">Single-line truncation</h3>")).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:ellipsis"')).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:clip"')).toEqual(true);
    expect(html.includes('data-text-overflow-sample="one-line"')).toEqual(true);
    expect(html.includes("text-overflow:truncate")).toEqual(false);
  });

  it("organizes line-clamp examples around clamped and one-line forms", () => {
    const html = renderToStaticMarkup(<LineClampDemo />);
    const lineClampSample = html.match(/<p class="[^"]*" data-line-clamp-sample="line-clamp:3"[^>]*>/)?.[0] ?? "";
    const oneLineSample = html.match(/<p class="[^"]*" data-line-clamp-sample="overflow:hidden text-overflow:ellipsis white-space:nowrap"[^>]*>/)?.[0] ?? "";

    expect(html.includes("line-clamp:none")).toEqual(false);
    expect(html.includes(">Multi-line clamps</h3>")).toEqual(true);
    expect(html.includes(">Single-line composition</h3>")).toEqual(true);
    expect(html.includes('data-line-clamp-sample="line-clamp:3"')).toEqual(true);
    expect(html.includes('data-line-clamp-sample="overflow:hidden text-overflow:ellipsis white-space:nowrap"')).toEqual(true);
    expect(lineClampSample.includes("max-w:[250px]")).toEqual(true);
    expect(lineClampSample.includes("style=")).toEqual(false);
    expect(oneLineSample.includes("style=")).toEqual(false);
  });

  it("contains intrinsic overflow-wrap comparisons inside the sample area", () => {
    const html = renderToStaticMarkup(<OverflowWrapDemo />);

    expect(html.includes('data-min-content-comparison="overflow-wrap"')).toEqual(true);
    expect(html.includes("grid-columns:[repeat(2,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("grid-columns:[minmax(0,1fr)]@max-[480px]")).toEqual(true);
    expect(html.includes("min-w:0 max-w:100% overflow-x:auto")).toEqual(true);
    expect(html.includes("w:min max-w:[160px]")).toEqual(true);
    expect(html.includes("grid-template-columns:repeat(2,max-content)")).toEqual(false);
  });
});
