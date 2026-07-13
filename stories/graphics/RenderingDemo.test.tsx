import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DynamicRangeLimitDemo, ImageOrientationDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, ViewTransitionNameDemo, WillChangeDemo } from "./RenderingDemo";

function referenceGroup(html: string, group: string) {
  const start = html.indexOf(`data-reference-group="${group}"`);
  if (start === -1) return "";
  const end = html.indexOf("</fieldset>", start);
  return html.slice(start, end);
}

describe("Rendering demo presentation", () => {
  it("keeps only sample asset data inline", () => {
    const html = renderToStaticMarkup(<ImageRenderingDemo />) + renderToStaticMarkup(<ImageResolutionDemo />) + renderToStaticMarkup(<TextRenderingDemo />) + renderToStaticMarkup(<WillChangeDemo />);
    const inlineStyleCount = html.match(/ style=/g)?.length ?? 0;
    const assetStyleCount = html.match(/data-rendering-asset=""/g)?.length ?? 0;

    expect(inlineStyleCount).toEqual(assetStyleCount);
    expect(assetStyleCount > 0).toEqual(true);
    expect(html.includes("display:inline-grid")).toEqual(false);
    expect(html.includes("display:grid;gap:12px")).toEqual(false);
    expect(html.includes("bg-size:[100%_100%]")).toEqual(true);
  });
});

describe("DynamicRangeLimitDemo", () => {
  it("keeps authored HDR comparisons and every directly named value in Token reference", () => {
    const html = renderToStaticMarkup(<DynamicRangeLimitDemo />);

    expect(html.includes('class="dynamic-range-limit:standard ')).toEqual(true);
    expect(html.includes('class="dynamic-range-limit:constrained ')).toEqual(true);
    expect(html.includes('class="dynamic-range-limit:no-limit ')).toEqual(true);
    expect(html.includes('data-token="dynamic-range-limit:standard"')).toEqual(true);
    expect(html.includes('data-token="dynamic-range-limit:constrained"')).toEqual(true);
    expect(html.includes('data-token="dynamic-range-limit:no-limit"')).toEqual(true);
    expect(html.match(/data-dynamic-range-subject=""/g)?.length).toEqual(3);
    expect(html.match(/bg-color:\[color\(rec2100-linear_2\.4_1\.35_0\.35\)\]/g)?.length).toEqual(3);
    expect(html.includes("All panels use the same HDR color in rec2100-linear, with channels above reference white.")).toEqual(true);
    expect(html.includes('data-support-value="color(rec2100-linear 2.4 1.35 0.35)"')).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes('data-support-property="dynamic-range-limit"')).toEqual(true);
    expect(html.includes('data-support-value="standard"')).toEqual(true);
    expect(html.includes("Complete value cases")).toEqual(false);
  });
});

describe("canonical rendering values", () => {
  it("uses a real raster asset for image interpolation and resolution samples", () => {
    const renderingHtml = renderToStaticMarkup(<ImageRenderingDemo />);
    const resolutionHtml = renderToStaticMarkup(<ImageResolutionDemo />);

    expect(renderingHtml.includes("data:image/png;base64,")).toEqual(true);
    expect(resolutionHtml.includes("data:image/png;base64,")).toEqual(true);
    expect(renderingHtml.includes("image/svg+xml")).toEqual(false);
    expect(resolutionHtml.includes("image/svg+xml")).toEqual(false);
    expect(renderingHtml.includes("image-rendering:edge")).toEqual(false);
    expect(renderingHtml.includes("image-rendering:smooth")).toEqual(true);
    expect(renderingHtml.includes("image-rendering:high-quality")).toEqual(true);
    expect(resolutionHtml.includes("bg-size:[32px_32px]")).toEqual(false);
    expect(resolutionHtml.includes("bg-repeat:no-repeat")).toEqual(true);
    expect(resolutionHtml.includes("bg-position:center")).toEqual(true);
  });

  it("keeps will-change and text-rendering on canonical CSS values", () => {
    const willChangeHtml = renderToStaticMarkup(<WillChangeDemo />);
    const textHtml = renderToStaticMarkup(<TextRenderingDemo />);

    expect(willChangeHtml.includes("will-change:scroll-position")).toEqual(true);
    expect(willChangeHtml.includes("will-change:[transform,opacity]")).toEqual(true);
    expect(referenceGroup(willChangeHtml, "supported-forms").includes('data-token="will-change:[transform,opacity]"')).toEqual(true);
    expect(willChangeHtml.includes("will-change:scroll<")).toEqual(false);
    expect(willChangeHtml.includes("transform hint")).toEqual(true);
    expect(willChangeHtml.includes("promoted layer")).toEqual(false);
    expect(willChangeHtml.includes('data-support-property="image-orientation"')).toEqual(false);
    expect(textHtml.includes("text-rendering:optimizeSpeed")).toEqual(true);
    expect(textHtml.includes("text-rendering:optimizeLegibility")).toEqual(true);
    expect(textHtml.includes("text-rendering:geometricPrecision")).toEqual(true);
    expect(textHtml.includes("text-rendering:speed")).toEqual(false);
    expect(textHtml.includes("text-rendering:legibility")).toEqual(false);
    expect(textHtml.includes("text-rendering:precision")).toEqual(false);
  });

  it("documents current image-orientation metadata and deprecated manual forms on content images", () => {
    const html = renderToStaticMarkup(<ImageOrientationDemo />);

    expect(html.match(/<img /g)?.length).toEqual(5);
    expect(html.includes("image-orientation:from-image")).toEqual(true);
    expect(html.includes("image-orientation:none")).toEqual(true);
    expect(html.includes("image-orientation:flip")).toEqual(true);
    expect(html.includes("image-orientation:[90deg]")).toEqual(true);
    expect(html.includes("image-orientation:[90deg_flip]")).toEqual(true);
    expect(html.includes("decorative images keep from-image behavior")).toEqual(true);
    expect(html.includes("deprecated and optional")).toEqual(true);
    expect(html.includes('data-support-value="90deg flip"')).toEqual(true);
    expect(html.includes('data-support-value="none"')).toEqual(true);
    expect(html.match(/data-orientation-asset="exif-oriented-raster"/g)?.length).toEqual(5);
    expect(html.includes("data:image/jpeg;base64,/9j/")).toEqual(true);
    expect(html.includes("RXhpZg")).toEqual(true);
  });

  it("describes raster density direction and gates base and snap support separately", () => {
    const html = renderToStaticMarkup(<ImageResolutionDemo />);

    expect(html.includes("Uses two image pixels per CSS px (192dpi)")).toEqual(true);
    expect(html.includes("2× source density")).toEqual(true);
    expect(html.includes('data-support-value="1dppx"')).toEqual(true);
    expect(html.includes('data-support-value="300dpi snap"')).toEqual(true);
  });
});

describe("ViewTransitionNameDemo", () => {
  it("uses real View Transition controls for both root and independently named captures", () => {
    const html = renderToStaticMarkup(<ViewTransitionNameDemo />);

    expect(html.match(/data-view-transition-name-sample=""/g)?.length).toEqual(5);
    expect(html.match(/data-view-transition-trigger=""/g)?.length).toEqual(5);
    expect(html.match(/<button(?=[^>]*data-view-transition-trigger="")(?=[^>]*type="button")[^>]*>/g)?.length).toEqual(5);
    expect(html.includes("view-transition-name:none")).toEqual(true);
    expect(html.includes("view-transition-name:auto")).toEqual(true);
    expect(html.includes("view-transition-name:match-element")).toEqual(true);
    expect(html.includes("view-transition-name:header")).toEqual(true);
    expect(html.includes("view-transition-name:[a]")).toEqual(true);
    expect(html.includes("auto derives a unique name from the element id, allowing matching ids to pair across documents")).toEqual(true);
    expect(html.includes("match-element derives a unique name from element identity for same-document transitions")).toEqual(true);
    expect(html.includes('data-token="view-transition-name:[hero-card]"')).toEqual(true);
    expect(html.includes('data-token="view-transition-name:$viewTransitionName"')).toEqual(true);
    expect(html.includes('data-token="view-transition-name:inherit"')).toEqual(true);
    expect(html.includes("document.startViewTransition()")).toEqual(true);
    expect(html.includes("none leaves the subject inside the root capture")).toEqual(true);
    expect(html.includes('data-support-property="view-transition-name"')).toEqual(true);
    expect(html.includes('data-support-value="auto"')).toEqual(true);
    expect(/data-view-transition-name-sample=""[^>]*style=/.test(html)).toEqual(false);
    expect(html.match(/aria-expanded="false"/g)?.length).toEqual(5);
    expect(html.match(/aria-controls=/g)?.length).toEqual(5);
    expect(html.includes('aria-pressed="false"')).toEqual(false);
    expect(html.match(/>Toggle view state<\/button>/g)?.length).toEqual(5);
  });
});
