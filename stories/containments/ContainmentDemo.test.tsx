import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ContainDemo } from "./ContainmentDemo";

describe("ContainDemo", () => {
  it("organizes examples across containment keywords, dynamic forms, and globals", () => {
    const html = renderToStaticMarkup(<ContainDemo />);

    expect(html.includes("No containment")).toEqual(true);
    expect(html.includes("Full isolation")).toEqual(true);
    expect(html.includes("Size containment")).toEqual(true);
    expect(html.includes("Layout, style, and paint")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("contain:none")).toEqual(true);
    expect(html.includes("contain:strict")).toEqual(true);
    expect(html.includes("contain:content")).toEqual(true);
    expect(html.includes("contain:size")).toEqual(true);
    expect(html.includes("contain:inline-size")).toEqual(true);
    expect(html.includes("contain:layout")).toEqual(true);
    expect(html.includes("contain:style")).toEqual(true);
    expect(html.includes("contain:paint")).toEqual(true);
    expect(html.includes("contain:[layout_paint]")).toEqual(true);
    expect(html.includes("contain:$x")).toEqual(true);
    expect(html.includes("contain:inherit")).toEqual(true);
    expect(html.includes("contain:initial")).toEqual(true);
    expect(html.includes("contain:revert")).toEqual(true);
    expect(html.includes("contain:revert-layer")).toEqual(true);
    expect(html.includes("contain:unset")).toEqual(true);
  });
});
