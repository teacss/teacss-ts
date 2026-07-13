import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DynamicRangeLimitDemo, ImageRenderingDemo, ImageResolutionDemo, TextRenderingDemo, ViewTransitionNameDemo, WillChangeDemo } from "./RenderingDemo";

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
    expect(html.includes("Complete value cases")).toEqual(false);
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
    expect(html.includes("auto derives a unique name from the element id when present")).toEqual(true);
    expect(html.includes("match-element derives a unique name from element identity for same-document transitions")).toEqual(true);
    expect(html.includes('data-token="view-transition-name:[hero-card]"')).toEqual(true);
    expect(html.includes('data-token="view-transition-name:$viewTransitionName"')).toEqual(true);
    expect(html.includes('data-token="view-transition-name:inherit"')).toEqual(true);
    expect(html.includes("document.startViewTransition()")).toEqual(true);
    expect(html.includes("none leaves the subject inside the root capture")).toEqual(true);
    expect(/data-view-transition-name-sample=""[^>]*style=/.test(html)).toEqual(false);
    expect(html.match(/aria-expanded="false"/g)?.length).toEqual(5);
    expect(html.match(/aria-controls=/g)?.length).toEqual(5);
    expect(html.includes('aria-pressed="false"')).toEqual(false);
    expect(html.match(/>Toggle view state<\/button>/g)?.length).toEqual(5);
  });
});
