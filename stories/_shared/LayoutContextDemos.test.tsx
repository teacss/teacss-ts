import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BreakAfterDemo, BreakBeforeDemo, BreakInsideDemo } from "./LayoutContextDemos";

describe("BreakBeforeDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakBeforeDemo />);

    expect(html.includes("Neutral breaks")).toEqual(true);
    expect(html.includes("Forced breaks")).toEqual(true);
    expect(html.includes("Page breaks")).toEqual(true);
    expect(html.includes("Column breaks")).toEqual(true);
    expect(html.includes("Region breaks")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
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
  });
});

describe("BreakAfterDemo", () => {
  it("organizes examples across neutral, forced, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakAfterDemo />);

    expect(html.includes("Neutral breaks")).toEqual(true);
    expect(html.includes("Forced breaks")).toEqual(true);
    expect(html.includes("Page breaks")).toEqual(true);
    expect(html.includes("Column breaks")).toEqual(true);
    expect(html.includes("Region breaks")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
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
  });
});

describe("BreakInsideDemo", () => {
  it("organizes examples across neutral, avoid, page, column, region, and global break values", () => {
    const html = renderToStaticMarkup(<BreakInsideDemo />);

    expect(html.includes("Neutral splitting")).toEqual(true);
    expect(html.includes("Avoid all breaks")).toEqual(true);
    expect(html.includes("Page splits")).toEqual(true);
    expect(html.includes("Column splits")).toEqual(true);
    expect(html.includes("Region splits")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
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
  });
});
