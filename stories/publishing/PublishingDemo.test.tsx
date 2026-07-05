import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BoxDecorationBreakPublishingDemo, ColumnCountDemo, ColumnFillDemo, ColumnSpanPublishingDemo, ColumnWidthDemo, MarginTrimDemo } from "./PublishingDemo";

describe("ColumnCountDemo", () => {
  it("organizes examples across automatic counts, generated counts, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnCountDemo />);

    expect(html.includes("Automatic count")).toEqual(true);
    expect(html.includes("Generated counts")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("column-count:auto")).toEqual(true);
    expect(html.includes("column-count:1")).toEqual(true);
    expect(html.includes("column-count:2")).toEqual(true);
    expect(html.includes("column-count:3")).toEqual(true);
    expect(html.includes("column-count:4")).toEqual(true);
    expect(html.includes("column-count:5")).toEqual(true);
    expect(html.includes("column-count:[4]")).toEqual(true);
    expect(html.includes("column-count:$cols")).toEqual(true);
    expect(html.includes("column-count:inherit")).toEqual(true);
    expect(html.includes("column-count:initial")).toEqual(true);
    expect(html.includes("column-count:revert")).toEqual(true);
    expect(html.includes("column-count:revert-layer")).toEqual(true);
    expect(html.includes("column-count:unset")).toEqual(true);
  });
});

describe("ColumnWidthDemo", () => {
  it("organizes examples across automatic width, generated widths, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnWidthDemo />);

    expect(html.includes("Automatic width")).toEqual(true);
    expect(html.includes("Generated widths")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("column-width:auto")).toEqual(true);
    expect(html.includes("column-width:12")).toEqual(true);
    expect(html.includes("column-width:1c")).toEqual(true);
    expect(html.includes("column-width:[20ch]")).toEqual(true);
    expect(html.includes("column-width:$measure")).toEqual(true);
    expect(html.includes("column-width:inherit")).toEqual(true);
    expect(html.includes("column-width:initial")).toEqual(true);
    expect(html.includes("column-width:revert")).toEqual(true);
    expect(html.includes("column-width:revert-layer")).toEqual(true);
    expect(html.includes("column-width:unset")).toEqual(true);
  });
});

describe("ColumnFillDemo", () => {
  it("organizes examples across fill keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnFillDemo />);

    expect(html.includes("Fill keywords")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("column-fill:auto")).toEqual(true);
    expect(html.includes("column-fill:balance")).toEqual(true);
    expect(html.includes("column-fill:balance-all")).toEqual(true);
    expect(html.includes("column-fill:[balance]")).toEqual(true);
    expect(html.includes("column-fill:$fill")).toEqual(true);
    expect(html.includes("column-fill:inherit")).toEqual(true);
    expect(html.includes("column-fill:initial")).toEqual(true);
    expect(html.includes("column-fill:revert")).toEqual(true);
    expect(html.includes("column-fill:revert-layer")).toEqual(true);
    expect(html.includes("column-fill:unset")).toEqual(true);
  });
});

describe("ColumnSpanPublishingDemo", () => {
  it("organizes examples across span keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ColumnSpanPublishingDemo />);

    expect(html.includes("Span keywords")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("column-span:none")).toEqual(true);
    expect(html.includes("column-span:all")).toEqual(true);
    expect(html.includes("column-span:[all]")).toEqual(true);
    expect(html.includes("column-span:$span")).toEqual(true);
    expect(html.includes("column-span:inherit")).toEqual(true);
    expect(html.includes("column-span:initial")).toEqual(true);
    expect(html.includes("column-span:revert")).toEqual(true);
    expect(html.includes("column-span:revert-layer")).toEqual(true);
    expect(html.includes("column-span:unset")).toEqual(true);
  });
});

describe("BoxDecorationBreakPublishingDemo", () => {
  it("organizes examples across fragment keywords and globals", () => {
    const html = renderToStaticMarkup(<BoxDecorationBreakPublishingDemo />);

    expect(html.includes("Fragment keywords")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("box-decoration:slice")).toEqual(true);
    expect(html.includes("box-decoration:clone")).toEqual(true);
    expect(html.includes("box-decoration:inherit")).toEqual(true);
    expect(html.includes("box-decoration:initial")).toEqual(true);
    expect(html.includes("box-decoration:revert")).toEqual(true);
    expect(html.includes("box-decoration:revert-layer")).toEqual(true);
    expect(html.includes("box-decoration:unset")).toEqual(true);
  });
});

describe("MarginTrimDemo", () => {
  it("organizes examples across disabled trimming, axes, edges, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<MarginTrimDemo />);

    expect(html.includes("No trimming")).toEqual(true);
    expect(html.includes("Axis trimming")).toEqual(true);
    expect(html.includes("Edge trimming")).toEqual(true);
    expect(html.includes("Dynamic values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("margin-trim:none")).toEqual(true);
    expect(html.includes("margin-trim:block")).toEqual(true);
    expect(html.includes("margin-trim:inline")).toEqual(true);
    expect(html.includes("margin-trim:block-start")).toEqual(true);
    expect(html.includes("margin-trim:inline-start")).toEqual(true);
    expect(html.includes("margin-trim:block-end")).toEqual(true);
    expect(html.includes("margin-trim:inline-end")).toEqual(true);
    expect(html.includes("margin-trim:[block_inline]")).toEqual(true);
    expect(html.includes("margin-trim:$trim")).toEqual(true);
    expect(html.includes("margin-trim:inherit")).toEqual(true);
    expect(html.includes("margin-trim:initial")).toEqual(true);
    expect(html.includes("margin-trim:revert")).toEqual(true);
    expect(html.includes("margin-trim:revert-layer")).toEqual(true);
    expect(html.includes("margin-trim:unset")).toEqual(true);
  });
});
