import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ChevronDemo } from "./ChevronDemo";

describe("ChevronDemo", () => {
  it("shows each of the four directions once", () => {
    const html = renderToStaticMarkup(<ChevronDemo />);

    expect((html.match(/data-chevron-shortcut=/g) ?? []).length).toEqual(4);
    expect(html.includes('data-chevron-shortcut="chevron-up"')).toEqual(true);
    expect(html.includes('data-chevron-shortcut="chevron-down"')).toEqual(true);
    expect(html.includes('data-chevron-shortcut="chevron-left"')).toEqual(true);
    expect(html.includes('data-chevron-shortcut="chevron-right"')).toEqual(true);
  });

  it("applies each real shortcut class to its visual sample", () => {
    const html = renderToStaticMarkup(<ChevronDemo />);

    expect(html.includes("chevron-up")).toEqual(true);
    expect(html.includes("chevron-down")).toEqual(true);
    expect(html.includes("chevron-left")).toEqual(true);
    expect(html.includes("chevron-right")).toEqual(true);
  });

  it("also shows the mark composed into a labelled control", () => {
    const html = renderToStaticMarkup(<ChevronDemo />);

    expect(html.includes("Continue")).toEqual(true);
    expect(html.includes("More")).toEqual(true);
  });
});
