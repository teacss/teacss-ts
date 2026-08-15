import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ArrowDemo } from "./ArrowDemo";

describe("ArrowDemo", () => {
  it("shows each of the eight marks once", () => {
    const html = renderToStaticMarkup(<ArrowDemo />);

    expect((html.match(/data-arrow-shortcut=/g) ?? []).length).toEqual(8);
    for (const name of ["chevron-up", "chevron-down", "chevron-left", "chevron-right", "triangle-up", "triangle-down", "triangle-left", "triangle-right"]) {
      expect(html.includes(`data-arrow-shortcut="${name}"`)).toEqual(true);
    }
  });

  it("also shows the marks composed into labelled controls", () => {
    const html = renderToStaticMarkup(<ArrowDemo />);

    expect(html.includes("Continue")).toEqual(true);
    expect(html.includes("More")).toEqual(true);
  });

  it("shows that ordinary utilities size and dim a mark", () => {
    const html = renderToStaticMarkup(<ArrowDemo />);

    expect(html.includes("triangle-right w:8x h:8x")).toEqual(true);
    expect(html.includes("chevron-down opacity:50")).toEqual(true);
  });
});
