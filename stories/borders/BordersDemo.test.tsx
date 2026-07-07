import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BorderRadiusDemo, OutlineColorDemo, OutlineDemo, OutlineOffsetDemo, OutlineStyleDemo, OutlineWidthDemo } from "./BordersDemo";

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
    expect(html.includes("radius-s:4x")).toEqual(true);
    expect(html.includes("radius-ss:4x")).toEqual(true);
    expect(html.includes("radius-u:[10px_28px/16px_32px]")).toEqual(true);
    expect(html.includes("rounded:")).toEqual(false);
  });

  it("labels token reference subgroups by CSS property while preserving radius token prefix data", () => {
    const html = renderToStaticMarkup(<BorderRadiusDemo />);

    expect(html.includes('data-family="theme-tokens"')).toEqual(true);
    expect(html.includes('data-family="supported-forms"')).toEqual(true);
    expect(html.includes('data-family="global-keywords"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-t"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radius-ss"')).toEqual(true);
    expect(html.includes(">border-radius</p>")).toEqual(true);
    expect(html.includes(">border-top-left-radius + border-top-right-radius</p>")).toEqual(true);
    expect(html.includes(">border-start-start-radius + border-end-start-radius</p>")).toEqual(true);
    expect(html.includes(">border-start-start-radius</p>")).toEqual(true);
    expect(html.includes(">border-top-radius</p>")).toEqual(false);
    expect(html.includes(">border-inline-start-radius</p>")).toEqual(false);
    expect(html.includes(">radius-t</p>")).toEqual(false);
    expect(html.includes(">radius-s</p>")).toEqual(false);
    expect(html.includes(">radius-ss</p>")).toEqual(false);
  });
});

describe("Outline demos", () => {
  it("organizes outline core examples like spacing with concrete groups", () => {
    const html = renderToStaticMarkup(<OutlineDemo />);

    expect(countOccurrences(html, 'data-outline-example-row=""')).toEqual(4);
    expect(html.includes(">Default outline</h4>")).toEqual(true);
    expect(html.includes(">Longhand composition</h4>")).toEqual(true);
    expect(html.includes(">Offset outside the border</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("outline outline-width:3 outline-color:teal-500")).toEqual(true);
    expect(html.includes("outline outline-style:dashed outline-color:pink-500")).toEqual(true);
    expect(html.includes("outline outline-offset:4")).toEqual(true);
    expect(html.includes("outline:[2px_solid_#0f766e]")).toEqual(true);
  });

  it("keeps outline longhand examples visible with explicit outline composition", () => {
    const widthHtml = renderToStaticMarkup(<OutlineWidthDemo />);
    const styleHtml = renderToStaticMarkup(<OutlineStyleDemo />);
    const colorHtml = renderToStaticMarkup(<OutlineColorDemo />);
    const offsetHtml = renderToStaticMarkup(<OutlineOffsetDemo />);

    expect(widthHtml.includes("outline outline-width:1")).toEqual(true);
    expect(widthHtml.includes("outline outline-width:$outlineWidth|3px")).toEqual(true);
    expect(styleHtml.includes("outline outline-style:dashed outline-color:pink-500")).toEqual(true);
    expect(styleHtml.includes("outline outline-style:$lineStyle|dotted outline-color:pink-500")).toEqual(true);
    expect(colorHtml.includes("outline outline-color:$ring|#0f766e")).toEqual(true);
    expect(offsetHtml.includes("outline outline-offset:$offset|6px")).toEqual(true);
  });

  it("labels outline token reference subgroups by CSS property", () => {
    const outlineHtml = renderToStaticMarkup(<OutlineDemo />);
    const widthHtml = renderToStaticMarkup(<OutlineWidthDemo />);
    const styleHtml = renderToStaticMarkup(<OutlineStyleDemo />);
    const colorHtml = renderToStaticMarkup(<OutlineColorDemo />);
    const offsetHtml = renderToStaticMarkup(<OutlineOffsetDemo />);

    expect(outlineHtml.includes('data-reference-subgroup="outline"')).toEqual(true);
    expect(outlineHtml.includes(">outline</p>")).toEqual(true);
    expect(outlineHtml.includes(">outline:</p>")).toEqual(false);
    expect(outlineHtml.includes("--color-border")).toEqual(true);
    expect(outlineHtml.includes("#D9D9D9")).toEqual(true);

    expect(widthHtml.includes('data-reference-subgroup="outline-width"')).toEqual(true);
    expect(widthHtml.includes(">outline-width</p>")).toEqual(true);
    expect(widthHtml.includes("outline-width:[3px]")).toEqual(true);

    expect(styleHtml.includes('data-reference-subgroup="outline-style"')).toEqual(true);
    expect(styleHtml.includes(">outline-style</p>")).toEqual(true);
    expect(styleHtml.includes("outline-style:[dashed]")).toEqual(true);

    expect(colorHtml.includes('data-reference-subgroup="outline-color"')).toEqual(true);
    expect(colorHtml.includes(">outline-color</p>")).toEqual(true);
    expect(colorHtml.includes("outline-color:red-800/50")).toEqual(true);

    expect(offsetHtml.includes('data-reference-subgroup="outline-offset"')).toEqual(true);
    expect(offsetHtml.includes(">outline-offset</p>")).toEqual(true);
    expect(offsetHtml.includes("outline-offset:[10px]")).toEqual(true);

    expect(`${outlineHtml}${widthHtml}${styleHtml}${colorHtml}${offsetHtml}`.includes("--T-outline-style")).toEqual(false);
  });
});
