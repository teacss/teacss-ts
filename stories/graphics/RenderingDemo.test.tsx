import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DynamicRangeLimitDemo, ViewTransitionNameDemo } from "./RenderingDemo";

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

    expect(html.match(/data-view-transition-name-sample=""/g)?.length).toEqual(3);
    expect(html.match(/data-view-transition-trigger=""/g)?.length).toEqual(3);
    expect(html.match(/<button(?=[^>]*data-view-transition-trigger="")(?=[^>]*type="button")[^>]*>/g)?.length).toEqual(3);
    expect(html.includes("view-transition-name:none")).toEqual(true);
    expect(html.includes("view-transition-name:header")).toEqual(true);
    expect(html.includes("view-transition-name:[a]")).toEqual(true);
    expect(html.includes("document.startViewTransition()")).toEqual(true);
    expect(html.includes("none leaves the subject inside the root capture")).toEqual(true);
    expect(/data-view-transition-name-sample=""[^>]*style=/.test(html)).toEqual(false);
  });
});
