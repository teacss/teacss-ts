import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskClipDemo, MaskCompositeDemo, MaskModeDemo, MaskOriginDemo, MaskPositionDemo, MaskSizeDemo, MaskTypeDemo } from "./MasksDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("Mask demos", () => {
  it("applies mask-type to real SVG mask elements", () => {
    const html = renderToStaticMarkup(<MaskTypeDemo />);

    expect(countOccurrences(html, "<mask")).toEqual(2);
    expect(/id="mask-type-alpha-[^"]+" class="mask-type:alpha"/.test(html)).toEqual(true);
    expect(/id="mask-type-luminance-[^"]+" class="mask-type:luminance"/.test(html)).toEqual(true);
    expect(/mask="url\(#mask-type-alpha-[^"]+\)"/.test(html)).toEqual(true);
    expect(/mask="url\(#mask-type-luminance-[^"]+\)"/.test(html)).toEqual(true);
    expect(html.includes("Black and white are both opaque under alpha")).toEqual(true);
  });

  it("keeps SVG mask ids unique when the demo is mounted more than once", () => {
    const html = renderToStaticMarkup(
      <>
        <MaskTypeDemo />
        <MaskTypeDemo />
      </>,
    );
    const ids = Array.from(html.matchAll(/<mask id="([^"]+)"/g), (match) => match[1]);

    expect(ids.length).toEqual(4);
    expect(new Set(ids).size).toEqual(4);
  });

  it("uses all four mask-composite operators", () => {
    const html = renderToStaticMarkup(<MaskCompositeDemo />);

    expect(countOccurrences(html, 'data-mask-composite-sample=""')).toEqual(4);
    expect(html.includes("mask-composite:add")).toEqual(true);
    expect(html.includes("mask-composite:subtract")).toEqual(true);
    expect(html.includes("mask-composite:intersect")).toEqual(true);
    expect(html.includes("mask-composite:exclude")).toEqual(true);
  });

  it("uses a visible luminance source when comparing mask modes", () => {
    const html = renderToStaticMarkup(<MaskModeDemo />);

    expect(html.includes("mask-image:[radial-gradient(circle_at_center,white_0_28%,gray_29%_45%,transparent_55%)]")).toEqual(true);
    expect(html.includes("luminance fades the gray ring")).toEqual(true);
  });

  it("uses a non-square intrinsic SVG fixture for mask position and size", () => {
    const positionHtml = renderToStaticMarkup(<MaskPositionDemo />);
    const sizeHtml = renderToStaticMarkup(<MaskSizeDemo />);

    expect(countOccurrences(positionHtml, 'data-mask-fixture="intrinsic-asymmetric"')).toEqual(3);
    expect(countOccurrences(sizeHtml, 'data-mask-fixture="intrinsic-asymmetric"')).toEqual(5);
    expect(positionHtml.includes('data-dynamic-asset-style=""')).toEqual(true);
    expect(sizeHtml.includes('data-dynamic-asset-style=""')).toEqual(true);
    expect(positionHtml.includes("data:image/svg+xml")).toEqual(true);
    expect(sizeHtml.includes("data:image/svg+xml")).toEqual(true);
    expect(sizeHtml.includes("width 100%, height auto")).toEqual(true);
    expect(sizeHtml.includes("mask-size:[100%_100%]")).toEqual(true);
    expect(sizeHtml.includes("coincides visually with contain in this square box")).toEqual(true);
    expect(sizeHtml.includes("preserveAspectRatio%3D%22none%22")).toEqual(true);
    expect(sizeHtml.includes("two-axis stretch")).toEqual(false);
  });

  it("isolates mask-clip from origin and mask-origin from clip", () => {
    const clipHtml = renderToStaticMarkup(<MaskClipDemo />);
    const originHtml = renderToStaticMarkup(<MaskOriginDemo />);

    expect(clipHtml.includes("mask-clip:content-box mask-origin:border-box")).toEqual(true);
    expect(clipHtml.includes("mask-clip:content-box mask-origin:content-box")).toEqual(false);
    expect(originHtml.includes("mask-origin:content-box mask-clip:border-box")).toEqual(true);
    expect(originHtml.includes("mask-origin:content-box mask-clip:content-box")).toEqual(false);
  });
});
