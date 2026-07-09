import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundPositionBlockDemo, BackgroundPositionInlineDemo } from "./BackgroundsDemo";

describe("logical background position demos", () => {
  it("teaches every inline-axis anchor and the exact TeaCSS prefix", () => {
    const html = renderToStaticMarkup(<BackgroundPositionInlineDemo />);

    expect(html.includes("background-position-inline")).toEqual(true);
    expect(html.includes("Logical inline anchors")).toEqual(true);
    expect(html.includes("Writing-mode aware")).toEqual(true);
    expect(html.includes("bg-position-a:start")).toEqual(true);
    expect(html.includes("bg-position-a:center")).toEqual(true);
    expect(html.includes("bg-position-a:end")).toEqual(true);
    expect(html.includes("bg-position-a:[start_2rem]")).toEqual(true);
    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
  });

  it("teaches every block-axis anchor and the exact TeaCSS prefix", () => {
    const html = renderToStaticMarkup(<BackgroundPositionBlockDemo />);

    expect(html.includes("background-position-block")).toEqual(true);
    expect(html.includes("Logical block anchors")).toEqual(true);
    expect(html.includes("Writing-mode aware")).toEqual(true);
    expect(html.includes("bg-position-c:start")).toEqual(true);
    expect(html.includes("bg-position-c:center")).toEqual(true);
    expect(html.includes("bg-position-c:end")).toEqual(true);
    expect(html.includes("bg-position-c:[end_10%]")).toEqual(true);
    expect(html.includes('data-reference-group="css-keywords"')).toEqual(true);
    expect(html.includes('data-reference-group="supported-forms"')).toEqual(true);
    expect(html.includes('data-reference-group="global-keywords"')).toEqual(true);
  });
});
