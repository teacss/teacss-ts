import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BreakBeforeDemo } from "./LayoutContextDemos";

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
