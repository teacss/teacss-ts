import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ScreenReaderDemo } from "./ScreenReaderDemo";

describe("screen-reader shortcut demo", () => {
  it("uses TeaCSS classes for screen-reader examples", () => {
    const html = renderToStaticMarkup(<ScreenReaderDemo />);

    expect(html.includes("style=")).toEqual(false);
    expect(/<button(?=[^>]*type="button")[^>]*>/.test(html)).toEqual(true);
    expect(html.includes("sr-only")).toEqual(true);
    expect(html.includes("sr-visible")).toEqual(true);
    expect(/<a(?=[^>]*href="#screen-reader-demo-target")(?=[^>]*class="[^"]*sr-only sr-visible@focus)[^>]*>/.test(html)).toEqual(true);
    expect(html.includes('id="screen-reader-demo-target"')).toEqual(true);
  });
});
