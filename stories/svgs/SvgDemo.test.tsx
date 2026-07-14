import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FillDemo, FillOpacityDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeOpacityDemo, StrokeWidthDemo } from "./SvgDemo";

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

    expect(markerHtml.includes('<marker id="start-arrow-start"')).toEqual(true);
    expect(markerHtml.includes("marker-start:url(#start-arrow-start)")).toEqual(true);
    expect(markerHtml.includes("marker-mid:url(#start-marker-dot)")).toEqual(true);
    expect(markerHtml.includes("marker-end:url(#start-arrow-end)")).toEqual(true);
    expect(markerHtml.includes('data-token="svg-marker-')).toEqual(false);
    expect(/class="[^"]*svg-marker-/.test(markerHtml)).toEqual(false);
    expect(paintHtml.includes("paint-order:[stroke_fill]")).toEqual(true);
  });

  it("keeps non-color SVG fixtures visible when the new color longhands are unsupported", () => {
    const widthHtml = renderToStaticMarkup(<StrokeWidthDemo />);
    const dashHtml = renderToStaticMarkup(<StrokeDasharrayDemo />);
    const joinHtml = renderToStaticMarkup(<StrokeLinejoinDemo />);
    const markerHtml = renderToStaticMarkup(<MarkerStartDemo />);
    const paintHtml = renderToStaticMarkup(<PaintOrderDemo />);

    expect(widthHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(dashHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(joinHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(markerHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(paintHtml.includes('fill="#14b8a6"')).toEqual(true);
    expect(paintHtml.includes('stroke="#fff"')).toEqual(true);
  });

  it("uses the current Fill and Stroke 3 line-join grammar", () => {
    const html = renderToStaticMarkup(<StrokeLinejoinDemo />);

    expect(html.includes("stroke-linejoin:miter")).toEqual(true);
    expect(html.includes("stroke-linejoin:round")).toEqual(true);
    expect(html.includes("stroke-linejoin:bevel")).toEqual(true);
    expect(html.includes("stroke-linejoin:crop")).toEqual(true);
    expect(html.includes("stroke-linejoin:arcs")).toEqual(true);
    expect(html.includes("stroke-linejoin:fallback")).toEqual(true);
    expect(html.includes("stroke-linejoin:[miter_round]")).toEqual(true);
    expect(html.includes("miter-clip")).toEqual(false);
    expect(html.includes("CSS.supports(&quot;stroke-linejoin&quot;, &quot;crop&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;stroke-linejoin&quot;, &quot;arcs&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;stroke-linejoin&quot;, &quot;fallback&quot;)")).toEqual(true);
    expect(html.includes("CSS.supports(&quot;stroke-linejoin&quot;, &quot;miter round&quot;)")).toEqual(true);
  });

  it("teaches the current stroke-width keywords in examples and Token reference", () => {
    const html = renderToStaticMarkup(<StrokeWidthDemo />);

    expect(html.includes("stroke-width:thin")).toEqual(true);
    expect(html.includes("stroke-width:medium")).toEqual(true);
    expect(html.includes("stroke-width:thick")).toEqual(true);
    expect(html.includes("stroke-width:hairline")).toEqual(false);
    expect(html.includes('data-token="stroke-width:thin"')).toEqual(true);
    expect(html.includes('data-token="stroke-width:medium"')).toEqual(true);
    expect(html.includes('data-token="stroke-width:thick"')).toEqual(true);
    expect(html.includes('data-token="stroke-width:[thin,_2px,_10%]"')).toEqual(true);
  });

  it("shows standards-valid lengths for numeric stroke width and dash patterns", () => {
    const widthHtml = renderToStaticMarkup(<StrokeWidthDemo />);
    const dashHtml = renderToStaticMarkup(<StrokeDasharrayDemo />);

    expect(widthHtml.includes('<span class="syntax-number">1px</span>')).toEqual(true);
    expect(widthHtml.includes('<span class="syntax-number">9px</span>')).toEqual(true);
    expect(dashHtml.includes('<span class="syntax-number">1px</span>')).toEqual(true);
    expect(dashHtml.includes('<span class="syntax-number">9px</span>')).toEqual(true);
    expect(dashHtml.includes("stroke-dasharray:[6px_4px]")).toEqual(true);
    expect(widthHtml.includes("Unitless numbers use the SVG coordinate system")).toEqual(false);
  });

  it("explains that stroke-miterlimit applies to miter and arcs joins", () => {
    const html = renderToStaticMarkup(<StrokeMiterlimitDemo />);

    expect(html.includes("miter and arcs joins")).toEqual(true);
    expect(html.includes("only affects miter joins")).toEqual(false);
  });

  it("documents the current fill-color and stroke-color longhands as browser-gated", () => {
    const html = renderToStaticMarkup(<FillDemo />) + renderToStaticMarkup(<StrokeDemo />);

    expect(html.includes('data-support-property="fill-color"')).toEqual(true);
    expect(html.includes('data-support-property="stroke-color"')).toEqual(true);
    expect(html.includes('<span class="syntax-property">fill-color</span>')).toEqual(true);
    expect(html.includes('<span class="syntax-property">stroke-color</span>')).toEqual(true);
    expect(html.includes("fill-color sets the color component of an SVG shape&#x27;s fill")).toEqual(true);
    expect(html.includes("stroke-color sets the color component of an SVG path or shape&#x27;s stroke")).toEqual(true);
    expect(html.includes("It does not set a paint server")).toEqual(true);
    expect(html.includes("not a full paint server")).toEqual(true);
  });

  it("teaches opacity 100 as preserving existing paint alpha", () => {
    const html = renderToStaticMarkup(<FillOpacityDemo />) + renderToStaticMarkup(<StrokeOpacityDemo />);

    expect(html.includes("Preserves the fill paint&#x27;s existing alpha")).toEqual(true);
    expect(html.includes("Preserves the stroke paint&#x27;s existing alpha")).toEqual(true);
    expect(html.includes("makes the fill paint fully opaque")).toEqual(false);
    expect(html.includes("makes the stroke paint fully opaque")).toEqual(false);
  });

  it("defines each reusable marker once per story", () => {
    const startHtml = renderToStaticMarkup(<MarkerStartDemo />);
    const midHtml = renderToStaticMarkup(<MarkerMidDemo />);
    const endHtml = renderToStaticMarkup(<MarkerEndDemo />);

    expect(startHtml.match(/<defs>/g)?.length).toEqual(1);
    expect(startHtml.match(/id="start-arrow-start"/g)?.length).toEqual(1);
    expect(startHtml.match(/id="start-marker-dot"/g)?.length).toEqual(1);
    expect(startHtml.match(/id="start-arrow-end"/g)?.length).toEqual(1);
    expect(midHtml.match(/<defs>/g)?.length).toEqual(1);
    expect(midHtml.match(/id="mid-arrow-start"/g)?.length).toEqual(1);
    expect(midHtml.match(/id="mid-marker-dot"/g)?.length).toEqual(1);
    expect(midHtml.match(/id="mid-arrow-end"/g)?.length).toEqual(1);
    expect(endHtml.match(/<defs>/g)?.length).toEqual(1);
    expect(endHtml.match(/id="end-arrow-start"/g)?.length).toEqual(1);
    expect(endHtml.match(/id="end-marker-dot"/g)?.length).toEqual(1);
    expect(endHtml.match(/id="end-arrow-end"/g)?.length).toEqual(1);
    expect((startHtml + midHtml + endHtml).match(/id="start-arrow-start"/g)?.length).toEqual(1);
    expect((startHtml + midHtml + endHtml).match(/id="mid-marker-dot"/g)?.length).toEqual(1);
    expect((startHtml + midHtml + endHtml).match(/id="end-arrow-end"/g)?.length).toEqual(1);
  });
});
