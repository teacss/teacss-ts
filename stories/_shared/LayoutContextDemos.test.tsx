import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo, ColumnsDemo } from "./LayoutContextDemos";

describe("ColumnsDemo", () => {
  it("organizes examples across automatic counts, fixed counts, width hints, and dynamic forms", () => {
    const html = renderToStaticMarkup(<ColumnsDemo />);

    expect(html.includes(">Automatic and fixed counts</h4>")).toEqual(true);
    expect(html.includes(">Preferred column widths</h4>")).toEqual(true);
    expect(html.includes(">Complete and variable forms</h4>")).toEqual(true);
    expect(html.includes(">columns</h4>")).toEqual(false);
    expect(html.includes("columns:auto")).toEqual(true);
    expect(html.includes("columns:2")).toEqual(true);
    expect(html.includes("columns:4")).toEqual(true);
    expect(html.includes("columns:1c")).toEqual(true);
    expect(html.includes("columns:3c")).toEqual(true);
    expect(html.includes("columns:[14rem_2]")).toEqual(true);
    expect(html.includes("columns:$measure")).toEqual(true);
    expect(html.includes('data-columns-sample="columns:2"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="columns"')).toEqual(true);
  });
});

describe("BreakBeforeDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakBeforeDemo />);

    expect(html.includes(">Automatic before behavior</h4>")).toEqual(true);
    expect(html.includes(">Forced before breaks</h4>")).toEqual(true);
    expect(html.includes(">Paged before breaks</h4>")).toEqual(true);
    expect(html.includes(">Column before breaks</h4>")).toEqual(true);
    expect(html.includes(">Region before breaks</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-before</h4>")).toEqual(false);
    expect(html.includes("break-before:auto")).toEqual(true);
    expect(html.includes("break-before:avoid")).toEqual(true);
    expect(html.includes("break-before:always")).toEqual(true);
    expect(html.includes("break-before:all")).toEqual(true);
    expect(html.includes("break-before:avoid-page")).toEqual(true);
    expect(html.includes("break-before:page")).toEqual(true);
    expect(html.includes("break-before:left")).toEqual(true);
    expect(html.includes("break-before:right")).toEqual(true);
    expect(html.includes("break-before:recto")).toEqual(true);
    expect(html.includes("break-before:verso")).toEqual(true);
    expect(html.includes("break-before:avoid-column")).toEqual(true);
    expect(html.includes("break-before:column")).toEqual(true);
    expect(html.includes("break-before:avoid-region")).toEqual(true);
    expect(html.includes("break-before:region")).toEqual(true);
    expect(html.includes("break-before:inherit")).toEqual(true);
    expect(html.includes("break-before:initial")).toEqual(true);
    expect(html.includes("break-before:revert")).toEqual(true);
    expect(html.includes("break-before:revert-layer")).toEqual(true);
    expect(html.includes("break-before:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-before:column"')).toEqual(true);
    expect(html.includes('data-break-mode="before"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-before"')).toEqual(true);
  });
});

describe("BreakAfterDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakAfterDemo />);

    expect(html.includes(">Automatic after behavior</h4>")).toEqual(true);
    expect(html.includes(">Forced after breaks</h4>")).toEqual(true);
    expect(html.includes(">Paged after breaks</h4>")).toEqual(true);
    expect(html.includes(">Column after breaks</h4>")).toEqual(true);
    expect(html.includes(">Region after breaks</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-after</h4>")).toEqual(false);
    expect(html.includes("break-after:auto")).toEqual(true);
    expect(html.includes("break-after:avoid")).toEqual(true);
    expect(html.includes("break-after:always")).toEqual(true);
    expect(html.includes("break-after:all")).toEqual(true);
    expect(html.includes("break-after:avoid-page")).toEqual(true);
    expect(html.includes("break-after:page")).toEqual(true);
    expect(html.includes("break-after:left")).toEqual(true);
    expect(html.includes("break-after:right")).toEqual(true);
    expect(html.includes("break-after:recto")).toEqual(true);
    expect(html.includes("break-after:verso")).toEqual(true);
    expect(html.includes("break-after:avoid-column")).toEqual(true);
    expect(html.includes("break-after:column")).toEqual(true);
    expect(html.includes("break-after:avoid-region")).toEqual(true);
    expect(html.includes("break-after:region")).toEqual(true);
    expect(html.includes("break-after:inherit")).toEqual(true);
    expect(html.includes("break-after:initial")).toEqual(true);
    expect(html.includes("break-after:revert")).toEqual(true);
    expect(html.includes("break-after:revert-layer")).toEqual(true);
    expect(html.includes("break-after:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-after:column"')).toEqual(true);
    expect(html.includes('data-break-mode="after"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-after"')).toEqual(true);
  });
});

describe("BreakInsideDemo", () => {
  it("organizes examples across neutral, avoid, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakInsideDemo />);

    expect(html.includes(">Automatic split behavior</h4>")).toEqual(true);
    expect(html.includes(">Avoid splitting</h4>")).toEqual(true);
    expect(html.includes(">Avoid page splits</h4>")).toEqual(true);
    expect(html.includes(">Avoid column splits</h4>")).toEqual(true);
    expect(html.includes(">Avoid region splits</h4>")).toEqual(true);
    expect(html.includes(">Cascade keywords</h4>")).toEqual(true);
    expect(html.includes(">break-inside</h4>")).toEqual(false);
    expect(html.includes("break-inside:auto")).toEqual(true);
    expect(html.includes("break-inside:avoid")).toEqual(true);
    expect(html.includes("break-inside:avoid-page")).toEqual(true);
    expect(html.includes("break-inside:avoid-column")).toEqual(true);
    expect(html.includes("break-inside:avoid-region")).toEqual(true);
    expect(html.includes("break-inside:inherit")).toEqual(true);
    expect(html.includes("break-inside:initial")).toEqual(true);
    expect(html.includes("break-inside:revert")).toEqual(true);
    expect(html.includes("break-inside:revert-layer")).toEqual(true);
    expect(html.includes("break-inside:unset")).toEqual(true);
    expect(html.includes('data-fragmentation-sample="break-inside:avoid-column"')).toEqual(true);
    expect(html.includes('data-break-mode="inside"')).toEqual(true);
    expect(html.includes('data-family="css-keywords"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="break-inside"')).toEqual(true);
  });
});
