import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FillDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDemo } from "./SvgDemo";

describe("SVG story presentation", () => {
  it("uses TeaCSS classes for ordinary SVG layout and paint", () => {
    const html = renderToStaticMarkup(<FillDemo />) + renderToStaticMarkup(<StrokeDemo />) + renderToStaticMarkup(<StrokeDasharrayDemo />) + renderToStaticMarkup(<PaintOrderDemo />) + renderToStaticMarkup(<MarkerStartDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("w:[116px] min-h:[112px] d:grid place-items:center")).toEqual(true);
    expect(html.includes("d:block w:[92px] h:[92px] overflow:visible")).toEqual(true);
  });

  it("keeps real SVG markers and paint geometry in the authored examples", () => {
    const markerHtml = renderToStaticMarkup(<MarkerStartDemo />);
    const paintHtml = renderToStaticMarkup(<PaintOrderDemo />);

    expect(markerHtml.includes('<marker id="arrow-start"')).toEqual(true);
    expect(markerHtml.includes("svg-marker-start:url(#arrow-start)")).toEqual(true);
    expect(paintHtml.includes("paint-order:[stroke_fill]")).toEqual(true);
  });
});
