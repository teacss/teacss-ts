import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BorderRadiusDemo } from "./BordersDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("BorderRadiusDemo", () => {
  it("organizes core examples like padding with concrete radius groups", () => {
    const html = renderToStaticMarkup(<BorderRadiusDemo />);

    expect(countOccurrences(html, 'data-borderradius-example-row=""')).toEqual(6);
    expect(html.includes(">All corners</h4>")).toEqual(true);
    expect(html.includes(">Physical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Logical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Physical corners</h4>")).toEqual(true);
    expect(html.includes(">Logical corners</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("radius-xs:4x")).toEqual(true);
    expect(html.includes("radius-ss:4x")).toEqual(true);
    expect(html.includes("radius-ys:[10px_28px/16px_32px]")).toEqual(true);
    expect(html.includes("rounded:")).toEqual(false);
  });

  it("labels token reference subgroups by CSS property while preserving radius token prefix data", () => {
    const html = renderToStaticMarkup(<BorderRadiusDemo />);

    expect(html.includes('data-family="theme-tokens"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-t"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-xs"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-ss"')).toEqual(true);
    expect(html.includes(">border-radius</p>")).toEqual(true);
    expect(html.includes(">border-top-left-radius + border-top-right-radius</p>")).toEqual(true);
    expect(html.includes(">border-start-start-radius + border-end-start-radius</p>")).toEqual(true);
    expect(html.includes(">border-start-start-radius</p>")).toEqual(true);
    expect(html.includes(">border-top-radius</p>")).toEqual(false);
    expect(html.includes(">border-inline-start-radius</p>")).toEqual(false);
    expect(html.includes(">radius-t</p>")).toEqual(false);
    expect(html.includes(">radius-xs</p>")).toEqual(false);
    expect(html.includes(">radius-ss</p>")).toEqual(false);
  });
});
