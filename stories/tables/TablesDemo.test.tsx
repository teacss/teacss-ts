import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BorderSpacingDemo } from "./TablesDemo";

describe("BorderSpacingDemo", () => {
  it("uses the shared responsive token columns without a fixed-column override", () => {
    const html = renderToStaticMarkup(<BorderSpacingDemo />);

    expect(html.includes('data-border-spacing-token-reference=""')).toEqual(false);
    expect(html.includes('data-family="border-spacing"')).toEqual(true);
    expect(html.includes('data-family="border-spacing-x"')).toEqual(true);
    expect(html.includes('data-family="border-spacing-y"')).toEqual(true);
    expect(html.includes('data-token-columns="3"')).toEqual(true);
    expect(html.includes("white-space: nowrap")).toEqual(false);
    expect(html.includes("border-spacing-x:9x")).toEqual(true);
    expect(html.includes("border-spacing-y:9x")).toEqual(true);
  });
});
