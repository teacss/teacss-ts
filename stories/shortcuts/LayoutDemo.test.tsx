import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LayoutDemo } from "./LayoutDemo";

describe("LayoutDemo", () => {
  it("shows the three approved layout shortcut samples without side explanations", () => {
    const html = renderToStaticMarkup(<LayoutDemo />);

    expect((html.match(/data-layout-shortcut=/g) ?? []).length).toEqual(3);
    expect(html.includes('data-layout-shortcut="layout:row"')).toEqual(true);
    expect(html.includes('data-layout-shortcut="layout:stack"')).toEqual(true);
    expect(html.includes('data-layout-shortcut="layout:center"')).toEqual(true);
    expect(html.includes("data-demo-section-row")).toEqual(false);
  });

  it("applies each real shortcut class to its visual sample", () => {
    const html = renderToStaticMarkup(<LayoutDemo />);

    expect(html.includes("layout:row gap:2x")).toEqual(true);
    expect(html.includes("layout:stack gap:2x")).toEqual(true);
    expect(html.includes("layout:center min-block-size:[120px]")).toEqual(true);
  });
});
