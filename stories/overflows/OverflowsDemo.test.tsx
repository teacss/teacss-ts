import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OverflowAnchorDemo, OverflowClipMarginDemo, OverflowDemo } from "../_shared/LayoutContextDemos";
import { BlockEllipsisDemo, ContinueDemo, MaxLinesDemo, TextOverflowDemo, TextTruncateDemo } from "../typography/TextDemo";
import { LineClampDemo } from "../typography/TypographyDemo";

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
    expect(html.includes(">Alias form</h4>")).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:ellipsis"')).toEqual(true);
    expect(html.includes('data-text-overflow-sample="text-overflow:clip"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="text-overflow"')).toEqual(true);
  });

  it("organizes text-truncate examples as the bare one-line shortcut", () => {
    const html = renderToStaticMarkup(<TextTruncateDemo />);

    expect(html.includes(">One-line truncation</h4>")).toEqual(true);
    expect(html.includes("text-truncate")).toEqual(true);
    expect(html.includes('data-text-truncate-sample="text-truncate"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
  });

  it("organizes block-ellipsis examples around marker choices", () => {
    const html = renderToStaticMarkup(<BlockEllipsisDemo />);

    expect(html.includes(">Browser marker</h4>")).toEqual(true);
    expect(html.includes(">No marker</h4>")).toEqual(true);
    expect(html.includes(">Custom marker</h4>")).toEqual(true);
    expect(html.includes('data-block-ellipsis-sample="block-ellipsis:auto"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="block-ellipsis"')).toEqual(true);
  });

  it("organizes line-clamp examples around unclamped, clamped, and one-line forms", () => {
    const html = renderToStaticMarkup(<LineClampDemo />);

    expect(html.includes(">No clamp</h4>")).toEqual(true);
    expect(html.includes(">Multi-line clamps</h4>")).toEqual(true);
    expect(html.includes(">Single-line shortcut</h4>")).toEqual(true);
    expect(html.includes('data-line-clamp-sample="line-clamp:3"')).toEqual(true);
    expect(html.includes('data-line-clamp-sample="text-truncate"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
  });

  it("organizes max-lines examples around line budgets", () => {
    const html = renderToStaticMarkup(<MaxLinesDemo />);

    expect(html.includes(">Two-line budget</h4>")).toEqual(true);
    expect(html.includes(">Four-line budget</h4>")).toEqual(true);
    expect(html.includes(">No line budget</h4>")).toEqual(true);
    expect(html.includes('data-max-lines-sample="max-lines:2"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-lines"')).toEqual(true);
  });

  it("organizes continue examples around continuation behavior", () => {
    const html = renderToStaticMarkup(<ContinueDemo />);

    expect(html.includes(">Default continuation</h4>")).toEqual(true);
    expect(html.includes(">Discard overflow fragments</h4>")).toEqual(true);
    expect(html.includes(">Collapse continuation</h4>")).toEqual(true);
    expect(html.includes('data-continue-sample="continue:discard"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="continue"')).toEqual(true);
  });
});
