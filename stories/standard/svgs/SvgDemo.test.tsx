import { describe, expect, it } from "bun:test";
import { DemoAuditModeProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { renderDemo } from "@teacss/storybooks/testing";
import { renderToStaticMarkup } from "react-dom/server";
import { FillDemo, MarkerEndDemo, MarkerMidDemo, MarkerStartDemo, PaintOrderDemo, StrokeDasharrayDemo, StrokeLinejoinDemo, StrokeMiterlimitDemo, StrokeWidthDemo } from "./SvgDemo";

describe("SVG story presentation", () => {
  it("keeps fill color theme tokens intact in an adaptive layout", () => {
    const html = renderToStaticMarkup(
      <DemoAuditModeProvider mode="force-token-reference">
        <FillDemo />
      </DemoAuditModeProvider>,
    );

    expect(html.includes('data-token-layout="adaptive"')).toEqual(true);
    expect(html.includes('data-token-columns="6"')).toEqual(false);
  });

  it("keeps real SVG markers and paint geometry in the authored examples", () => {
    const markerHtml = renderDemo(MarkerStartDemo);
    const paintHtml = renderDemo(PaintOrderDemo);

    expect(markerHtml.includes('<marker id="start-arrow-start"')).toEqual(true);
    expect(markerHtml.includes("marker-start:url(#start-arrow-start)")).toEqual(true);
    expect(markerHtml.includes("marker-mid:url(#start-marker-dot)")).toEqual(true);
    expect(markerHtml.includes("marker-end:url(#start-arrow-end)")).toEqual(true);
    expect(markerHtml.includes('data-token="svg-marker-')).toEqual(false);
    expect(/class="[^"]*svg-marker-/.test(markerHtml)).toEqual(false);
    expect(paintHtml.includes("paint-order:[stroke_fill]")).toEqual(true);
  });

  it("keeps non-color SVG fixtures visible independently of color utilities", () => {
    const widthHtml = renderDemo(StrokeWidthDemo);
    const dashHtml = renderDemo(StrokeDasharrayDemo);
    const joinHtml = renderDemo(StrokeLinejoinDemo);
    const markerHtml = renderDemo(MarkerStartDemo);
    const paintHtml = renderDemo(PaintOrderDemo);

    expect(widthHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(dashHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(joinHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(markerHtml.includes('stroke="currentColor"')).toEqual(true);
    expect(paintHtml.includes('fill="#14b8a6"')).toEqual(true);
    expect(paintHtml.includes('stroke="#fff"')).toEqual(true);
  });

  it("uses the current Fill and Stroke 3 line-join grammar", () => {
    const html = renderDemo(StrokeLinejoinDemo);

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

  it("teaches only the stroke-width forms Fill and Stroke 3 defines", () => {
    const html = renderDemo(StrokeWidthDemo);

    expect(html.includes("stroke-width:1")).toEqual(true);
    // `<line-width>` keywords are not part of the `<length-percentage>#` grammar.
    expect(html.includes("stroke-width:thin")).toEqual(false);
    expect(html.includes("stroke-width:medium")).toEqual(false);
    expect(html.includes("stroke-width:thick")).toEqual(false);
  });

  it("shows standards-valid lengths for dash patterns", () => {
    const dashHtml = renderDemo(StrokeDasharrayDemo);

    expect(dashHtml.includes("stroke-dasharray:[6px_4px]")).toEqual(true);
  });

  it("explains that stroke-miterlimit applies to miter and arcs joins", () => {
    const html = renderDemo(StrokeMiterlimitDemo);

    expect(html.includes("miter and arcs joins")).toEqual(true);
    expect(html.includes("only affects miter joins")).toEqual(false);
  });

  it("defines each reusable marker once per story", () => {
    const startHtml = renderDemo(MarkerStartDemo);
    const midHtml = renderDemo(MarkerMidDemo);
    const endHtml = renderDemo(MarkerEndDemo);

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
