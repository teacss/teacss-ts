import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResponsiveDemo } from "./ResponsiveDemo";

describe("ResponsiveDemo", () => {
  it("uses TeaCSS classes for ordinary presentation", () => {
    const html = renderToStaticMarkup(<ResponsiveDemo />);

    expect(html.includes("style=")).toEqual(false);
  });

  it("describes inclusive max breakpoints accurately", () => {
    const html = renderToStaticMarkup(<ResponsiveDemo />);

    expect(html.includes("visible from @md through the @lg boundary")).toEqual(true);
    expect(html.includes("Hidden below @md and above @lg.")).toEqual(true);
    expect(html.includes("Hidden below @md and at @lg and up.")).toEqual(false);
  });

  it("offers a keyboard-operable container query comparison", () => {
    const html = renderToStaticMarkup(<ResponsiveDemo />);

    expect(html.includes('data-responsive-container="compact"')).toEqual(true);
    expect(html.includes('data-responsive-container-content=""')).toEqual(true);
    expect(html.includes('data-responsive-container-trigger=""')).toEqual(true);
    expect(/<button(?=[^>]*data-responsive-container-trigger="")(?=[^>]*type="button")[^>]*>/.test(html)).toEqual(true);
    expect(html.includes("w:[320px]")).toEqual(true);
    expect(html.includes('data-responsive-container-wide-class="w:[440px]"')).toEqual(true);
    expect(html.includes("flex-direction:row@container-sm")).toEqual(true);
  });
});
