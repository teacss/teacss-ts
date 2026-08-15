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

  it("shows that a utility aimed at the mark carries @::after", () => {
    const html = renderToStaticMarkup(<ArrowDemo />);

    // The declarations live on the pseudo-element, so a bare `w:4` would resize
    // the host box instead of the mark.
    expect(html.includes("triangle-right w:4@::after h:4@::after")).toEqual(true);
    expect(html.includes("chevron-down opacity:50@::after")).toEqual(true);
    expect(html.includes("triangle-up text-color:[#b91c1c]")).toEqual(true);
  });
});
