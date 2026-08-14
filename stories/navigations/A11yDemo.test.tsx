import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ForcedColorAdjustDemo, ScreenReaderDemo } from "./A11yDemo";

describe("accessibility demos", () => {
  it("uses TeaCSS classes for screen-reader examples", () => {
    const html = renderToStaticMarkup(<ScreenReaderDemo />);

    expect(html.includes("style=")).toEqual(false);
    expect(/<button(?=[^>]*type="button")[^>]*>/.test(html)).toEqual(true);
    expect(html.includes("sr-only")).toEqual(true);
    expect(html.includes("sr-visible")).toEqual(true);
    expect(/<a(?=[^>]*href="#screen-reader-demo-target")(?=[^>]*class="[^"]*sr-only sr-visible@focus)[^>]*>/.test(html)).toEqual(true);
    expect(html.includes('id="screen-reader-demo-target"')).toEqual(true);
  });

  it("compares forced-color behavior without pretending ordinary color mode proves it", () => {
    const html = renderToStaticMarkup(<ForcedColorAdjustDemo />);

    expect(html.includes('data-forced-color-sample="auto"')).toEqual(true);
    expect(html.includes('data-forced-color-sample="none"')).toEqual(true);
    expect(html.includes("forced-color-adjust:auto")).toEqual(true);
    expect(html.includes("forced-color-adjust:none")).toEqual(true);
    expect(html.includes("In ordinary color mode both cards keep their authored colors")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes("style=")).toEqual(false);
  });
});
