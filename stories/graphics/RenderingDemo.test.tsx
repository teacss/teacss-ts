import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DynamicRangeLimitDemo } from "./RenderingDemo";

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
