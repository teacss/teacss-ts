import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { LayoutDemo } from "./LayoutDemo";

describe("LayoutDemo", () => {
  it("shows the four approved layout shortcut samples without side explanations", () => {
    const html = renderToStaticMarkup(<LayoutDemo />);

    expect((html.match(/data-layout-shortcut=/g) ?? []).length).toEqual(4);
    expect(html.includes('data-layout-shortcut="hstack"')).toEqual(true);
    expect(html.includes('data-layout-shortcut="vstack"')).toEqual(true);
    expect(html.includes('data-layout-shortcut="centered"')).toEqual(true);
    expect(html.includes('data-layout-shortcut="inline-centered"')).toEqual(true);
    expect(html.includes("data-demo-section-row")).toEqual(false);
  });

  it("applies each real shortcut class to its visual sample", () => {
    const html = renderToStaticMarkup(<LayoutDemo />);

    expect(html.includes("hstack gap:2x")).toEqual(true);
    expect(html.includes("vstack gap:2x")).toEqual(true);
    expect(html.includes("centered min-block-size:[120px]")).toEqual(true);
    expect(html.includes("inline-centered min-block-size:[44px]")).toEqual(true);
  });
});
