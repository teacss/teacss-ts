import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  BorderColorDemo,
  BorderDemo,
  BorderImageDemo,
  BorderImageOutsetDemo,
  BorderImageSliceDemo,
  BorderImageSourceDemo,
  BorderImageWidthDemo,
  BorderRadiusDemo,
  BorderRepeatDemo,
  BorderStyleDemo,
  BorderWidthDemo,
  CornerDemo,
  CornerShapeDemo,
  OutlineColorDemo,
  OutlineDemo,
  OutlineOffsetDemo,
  OutlineStyleDemo,
  OutlineWidthDemo,
} from "./BordersDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

function explanationFor(html: string, token: string) {
  const tokenIndex = html.indexOf(`data-token="${token}"`);
  if (tokenIndex < 0) return "";
  return html.slice(tokenIndex).match(/data-explain="([^"]*)"/)?.[1] ?? "";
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
    expect(html.includes("radius:[10px_20px/16px_32px]")).toEqual(true);
    expect(html.includes("radius-u:[10px_28px/16px_32px]")).toEqual(true);
    expect(html.includes("radius-tl:[10px_16px]")).toEqual(true);
    expect(html.includes("radius-tl:[10px_20px/30px_40px]")).toEqual(false);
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

describe("Border demos", () => {
  it("compares border-image sources with identical border composition", () => {
    const html = renderToStaticMarkup(<BorderImageSourceDemo />);

    expect(html.includes(">border-image-source:[linear-gradient(red,blue)]</h4>")).toEqual(true);
    expect(html.includes(">border-image-source:none</h4>")).toEqual(true);
    expect(countOccurrences(html, 'data-border-image-source-box=""')).toEqual(2);
    expect(countOccurrences(html, "Same border box · slice:1")).toEqual(2);
  });

  it("shows how border-image slice maps a nine-region source with and without fill", () => {
    const html = renderToStaticMarkup(<BorderImageSliceDemo />);

    expect(html.includes(">border-image-slice:30</h4>")).toEqual(true);
    expect(html.includes(">border-image-slice:[30_fill]</h4>")).toEqual(true);
    expect(countOccurrences(html, 'data-border-image-slice-box=""')).toEqual(2);
    expect(html.includes("Center patch omitted")).toEqual(true);
    expect(html.includes("Center patch painted by fill")).toEqual(true);
  });

  it("compares border-image widths inside the same border box", () => {
    const html = renderToStaticMarkup(<BorderImageWidthDemo />);

    expect(html.includes(">border-image-width:1</h4>")).toEqual(true);
    expect(html.includes(">border-image-width:[18px]</h4>")).toEqual(true);
    expect(countOccurrences(html, 'data-border-image-width-box=""')).toEqual(2);
    expect(html.includes("Dashed line = same border box")).toEqual(true);
  });

  it("compares border-image outset against the unchanged border box", () => {
    const html = renderToStaticMarkup(<BorderImageOutsetDemo />);

    expect(html.includes(">border-image-outset:0</h4>")).toEqual(true);
    expect(html.includes(">border-image-outset:[7px]</h4>")).toEqual(true);
    expect(countOccurrences(html, 'data-border-image-outset-box=""')).toEqual(2);
    expect(html.includes("Dashed line = unchanged border box")).toEqual(true);
  });

  it("explains cascade, variable fallback, variable, and bracket forms before keywords or scales", () => {
    const colorHtml = renderToStaticMarkup(<BorderColorDemo />);
    const radiusHtml = renderToStaticMarkup(<BorderRadiusDemo />);
    const sourceHtml = renderToStaticMarkup(<BorderImageSourceDemo />);
    const widthHtml = renderToStaticMarkup(<BorderImageWidthDemo />);
    const outsetHtml = renderToStaticMarkup(<BorderImageOutsetDemo />);
    const imageHtml = renderToStaticMarkup(<BorderImageDemo />);
    const repeatHtml = renderToStaticMarkup(<BorderRepeatDemo />);

    expect(explanationFor(colorHtml, "border-color:$color|white")).toEqual("Reads border color on all edges from the --color CSS variable with the authored fallback.");
    expect(explanationFor(radiusHtml, "radius:$edgeRadius")).toEqual("Reads the radius on all corners from the --edgeRadius CSS variable.");
    expect(explanationFor(radiusHtml, "radius:[10px_20px]")).toEqual("Uses the exact bracketed CSS value for the radius on all corners.");
    expect(explanationFor(radiusHtml, "radius-t:[10px_20px/30px_40px]")).toEqual("Uses the exact bracketed CSS value for the radius on the top corner pair; slash syntax gives each owned corner separate horizontal and vertical radii.");
    expect(explanationFor(sourceHtml, "border-image-source:$source")).toEqual("Reads border-image-source from the --source CSS variable.");
    expect(explanationFor(sourceHtml, "border-image-source:[url(star.png)]")).toEqual("Uses the exact bracketed CSS image value for border-image-source.");
    expect(explanationFor(sourceHtml, "border-image-source:initial")).toEqual("Resets border-image-source to the CSS initial value.");
    expect(explanationFor(renderToStaticMarkup(<BorderImageSliceDemo />), "border-image-slice:[30_fill]")).toEqual("Uses the exact bracketed CSS value for border-image-slice and paints the center region with fill.");
    expect(explanationFor(widthHtml, "border-image-width:$width")).toEqual("Reads border-image-width from the --width CSS variable.");
    expect(explanationFor(widthHtml, "border-image-width:[10px]")).toEqual("Uses the exact bracketed CSS value for border-image-width.");
    expect(explanationFor(outsetHtml, "border-image-outset:$outset")).toEqual("Reads border-image-outset from the --outset CSS variable.");
    expect(explanationFor(outsetHtml, "border-image-outset:[7px]")).toEqual("Uses the exact bracketed CSS value for border-image-outset.");
    expect(explanationFor(imageHtml, "border-image:$image")).toEqual("Reads border-image from the --image CSS variable.");
    expect(explanationFor(imageHtml, "border-image:[url(star.png)_30_round]")).toEqual("Uses the exact bracketed CSS border-image shorthand, keeping its source, slice, width, outset, and repeat components together.");
    expect(explanationFor(repeatHtml, "border-repeat:$repeat")).toEqual("Reads border-image-repeat from the --repeat CSS variable.");
    expect(explanationFor(repeatHtml, "border-repeat:[stretch_round]")).toEqual("Uses the exact bracketed CSS value for border-image-repeat, including distinct horizontal and vertical modes.");
  });

  it("keeps border-image fixture geometry in TeaCSS classes and inline styles only for dynamic assets", () => {
    const sourceHtml = renderToStaticMarkup(<BorderImageSourceDemo />);
    const sliceHtml = renderToStaticMarkup(<BorderImageSliceDemo />);
    const widthHtml = renderToStaticMarkup(<BorderImageWidthDemo />);
    const outsetHtml = renderToStaticMarkup(<BorderImageOutsetDemo />);

    expect(sourceHtml.includes("box-sizing:border-box d:grid place-items:center p-y:[10px] p-x:[14px]")).toEqual(true);
    expect(sourceHtml.includes("w:[240px] h:[104px] border-width:14 border-style:solid")).toEqual(true);
    expect(sourceHtml.includes("style=")).toEqual(false);
    expect(widthHtml.includes("w:[220px] h:[104px] border-width:8 border-style:solid")).toEqual(true);
    expect(widthHtml.includes("style=")).toEqual(false);
    expect(outsetHtml.includes("w:[184px] h:[76px] border-width:8 border-style:solid")).toEqual(true);
    expect(outsetHtml.includes("style=")).toEqual(false);
    expect(sliceHtml.includes("w:[240px] h:[126px] border-width:18 border-style:solid")).toEqual(true);
    expect(countOccurrences(sliceHtml, 'data-dynamic-asset-style=""')).toEqual(2);
    expect(countOccurrences(sliceHtml, "border-image-source:url(&quot;data:image/svg+xml")).toEqual(2);
    expect(`${sourceHtml}${sliceHtml}${widthHtml}${outsetHtml}`.includes("data-dynamic-geometry-style")).toEqual(false);
    expect(`${sourceHtml}${sliceHtml}${widthHtml}${outsetHtml}`.includes("width:240px")).toEqual(false);
    expect(`${sourceHtml}${sliceHtml}${widthHtml}${outsetHtml}`.includes("height:104px")).toEqual(false);
    expect(`${sourceHtml}${sliceHtml}${widthHtml}${outsetHtml}`.includes("padding:10px 14px")).toEqual(false);
  });

  it("organizes border core examples like outlines with concrete groups", () => {
    const html = renderToStaticMarkup(<BorderDemo />);

    expect(countOccurrences(html, 'data-border-example-row=""')).toEqual(5);
    expect(html.includes(">Default border</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Physical sides</h4>")).toEqual(true);
    expect(html.includes(">Logical sides</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("border border-color:current")).toEqual(true);
    expect(html.includes("border-x border-color:teal-500")).toEqual(true);
    expect(html.includes("border-a border-color:jade-500")).toEqual(true);
    expect(html.includes("border-s border-color:jade-500")).toEqual(true);
    expect(html.includes("border:[2px_solid_#0f766e]")).toEqual(true);
    expect(html.includes("border-x/y target physical left/right and top/bottom pairs")).toEqual(true);
    expect(html.includes("border-a/c target logical inline/block axes")).toEqual(true);
  });

  it("uses a discrete nine-slice source so border-image repeat modes remain comparable", () => {
    const html = renderToStaticMarkup(<BorderRepeatDemo />);

    expect(countOccurrences(html, 'data-border-repeat-fixture="discrete-nine-slice"')).toEqual(4);
    expect(countOccurrences(html, 'data-dynamic-asset-style=""')).toEqual(4);
    expect(html.includes("data:image/svg+xml")).toEqual(true);
    expect(html.includes("repeating-linear-gradient")).toEqual(false);
    expect(html.includes("border-repeat:stretch")).toEqual(true);
    expect(html.includes("border-repeat:repeat")).toEqual(true);
    expect(html.includes("border-repeat:round")).toEqual(true);
    expect(html.includes("border-repeat:space")).toEqual(true);
    expect(countOccurrences(html, 'data-token="border-repeat:[stretch_round]"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="border-repeat:$repeat"')).toEqual(1);
    expect(html.includes("border-repeat:$value")).toEqual(false);
  });

  it("keeps border longhand examples visible with explicit border composition", () => {
    const widthHtml = renderToStaticMarkup(<BorderWidthDemo />);
    const styleHtml = renderToStaticMarkup(<BorderStyleDemo />);
    const colorHtml = renderToStaticMarkup(<BorderColorDemo />);

    expect(widthHtml.includes("border border-width:1")).toEqual(true);
    expect(widthHtml.includes("border border-width:$lineWidth|3px")).toEqual(true);
    expect(styleHtml.includes("border border-style:dashed border-color:pink-500")).toEqual(true);
    expect(styleHtml.includes("border border-style:$lineStyle|dotted border-color:pink-500")).toEqual(true);
    expect(colorHtml.includes("border border-width:4 border-style:solid border-color:$line|#0f766e")).toEqual(true);
  });

  it("organizes border-color core examples like background-color with directional border forms", () => {
    const html = renderToStaticMarkup(<BorderColorDemo />);

    expect(countOccurrences(html, 'data-bordercolor-example-row=""')).toEqual(7);
    expect(html.includes(">Theme palette</h4>")).toEqual(true);
    expect(html.includes(">Directional prefixes</h4>")).toEqual(true);
    expect(html.includes(">Opacity suffix</h4>")).toEqual(true);
    expect(html.includes(">CSS variable fallback</h4>")).toEqual(true);
    expect(html.includes(">CSS color keywords and functions</h4>")).toEqual(true);
    expect(html.includes(">Arbitrary color</h4>")).toEqual(true);
    expect(html.includes(">Special color behavior</h4>")).toEqual(true);
    expect(html.includes("border-color:blue-500/50")).toEqual(true);
    expect(html.includes("border-color:[#abc]/30")).toEqual(true);
    expect(html.includes("border-color:[lab(50%_40_59.5)]")).toEqual(true);
    expect(html.includes("border-t-color:pink-500")).toEqual(true);
    expect(html.includes("border-a-color:teal-500")).toEqual(true);
    expect(html.includes("border-s-color:jade-500")).toEqual(true);
    expect(countOccurrences(html, 'data-token="border-color:$color"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="border-color:inherit"')).toEqual(1);
  });

  it("labels border token reference subgroups by CSS property", () => {
    const borderHtml = renderToStaticMarkup(<BorderDemo />);
    const widthHtml = renderToStaticMarkup(<BorderWidthDemo />);
    const styleHtml = renderToStaticMarkup(<BorderStyleDemo />);
    const colorHtml = renderToStaticMarkup(<BorderColorDemo />);

    expect(borderHtml.includes('data-reference-subgroup="border"')).toEqual(true);
    expect(borderHtml.includes('data-reference-subgroup="border-left + border-right"')).toEqual(true);
    expect(borderHtml.includes('data-reference-subgroup="border-inline"')).toEqual(true);
    expect(borderHtml.includes('data-reference-subgroup="border-block-start"')).toEqual(true);
    expect(borderHtml.includes(">border</p>")).toEqual(true);
    expect(borderHtml.includes(">border-x</p>")).toEqual(false);
    expect(borderHtml.includes("--color-border")).toEqual(true);
    expect(borderHtml.includes("#D9D9D9")).toEqual(true);

    expect(widthHtml.includes('data-reference-subgroup="border-width"')).toEqual(true);
    expect(widthHtml.includes('data-reference-subgroup="border-left-width + border-right-width"')).toEqual(true);
    expect(widthHtml.includes('data-reference-subgroup="border-inline-width"')).toEqual(true);
    expect(widthHtml.includes('data-reference-subgroup="border-top-width"')).toEqual(true);
    expect(widthHtml.includes(">border-width</p>")).toEqual(true);
    expect(widthHtml.includes("border-width:[3px]")).toEqual(true);
    expect(widthHtml.includes("border-width:1x")).toEqual(true);
    expect(widthHtml.includes("border-width:$width")).toEqual(true);
    expect(widthHtml.includes("border-width:$value")).toEqual(false);
    expect(widthHtml.includes("Uses the 1x spacing theme token for border width on all edges.")).toEqual(true);

    expect(styleHtml.includes('data-reference-subgroup="border-style"')).toEqual(true);
    expect(styleHtml.includes('data-reference-subgroup="border-left-style + border-right-style"')).toEqual(true);
    expect(styleHtml.includes('data-reference-subgroup="border-inline-style"')).toEqual(true);
    expect(styleHtml.includes('data-reference-subgroup="border-top-style"')).toEqual(true);
    expect(styleHtml.includes(">border-style</p>")).toEqual(true);
    expect(styleHtml.includes("border-style:[dashed]")).toEqual(true);

    expect(colorHtml.includes('data-reference-subgroup="border-color"')).toEqual(false);
    expect(colorHtml.includes(">border-color</p>")).toEqual(false);
    expect(colorHtml.includes("border-color:red-500/50")).toEqual(true);

    expect(`${borderHtml}${widthHtml}${styleHtml}${colorHtml}`.includes("--T-border-style")).toEqual(false);
  });

  it("formats border-color token reference like background-color while keeping directional forms", () => {
    const html = renderToStaticMarkup(<BorderColorDemo />);

    expect(html.includes('data-bordercolor-token-reference=""')).toEqual(false);
    expect(html.includes('data-family="gray"')).toEqual(true);
    expect(html.includes('data-family="red"')).toEqual(true);
    expect(html.includes('data-token-columns="6"')).toEqual(true);
    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes(">CSS color keywords</p>")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
    expect(html.includes("border-color:$color|white")).toEqual(true);
    expect(html.includes("border-color:$value")).toEqual(false);
    expect(html.includes("border-t-color:blue-800")).toEqual(true);
    expect(html.includes("border-a-color:pink-500")).toEqual(true);
    expect(html.includes("border-s-color:jade-500")).toEqual(true);
    expect(html.includes('data-token="border-t-color:black"')).toEqual(true);
    expect(html.includes('data-token="border-r-color:white"')).toEqual(true);
    expect(html.includes('data-token="border-a-color:transparent"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-top-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-inline-color"')).toEqual(true);
  });

  it("describes color global keywords for the property being documented", () => {
    const borderHtml = renderToStaticMarkup(<BorderColorDemo />);
    const outlineHtml = renderToStaticMarkup(<OutlineColorDemo />);

    expect(borderHtml.includes("Uses the parent element&#x27;s border-color value.")).toEqual(true);
    expect(outlineHtml.includes("Uses the parent element&#x27;s outline-color value.")).toEqual(true);
    expect(`${borderHtml}${outlineHtml}`.includes("Uses the parent element&#x27;s color value.")).toEqual(false);
  });
});

describe("Corner demos", () => {
  it("organizes corner core examples like spacing with concrete groups", () => {
    const html = renderToStaticMarkup(<CornerDemo />);

    expect(countOccurrences(html, 'data-corner-example-row=""')).toEqual(6);
    expect(html.includes(">All corners</h4>")).toEqual(true);
    expect(html.includes(">Physical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Logical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Physical corners</h4>")).toEqual(true);
    expect(html.includes(">Logical corners</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("corner-s:[14px_bevel]")).toEqual(true);
    expect(html.includes("corner-ss:[14px_bevel]")).toEqual(true);
    expect(html.includes("corner:[14px_bevel]")).toEqual(true);
    expect(html.includes("radius:2x corner:2x")).toEqual(true);
    expect(html.includes("radius:[14px] corner:[14px_bevel]")).toEqual(true);
    expect(html.includes("radius-t:[10px_26px] corner-t:[10px_26px_scoop_notch]")).toEqual(true);
    expect(html.includes("radius-ss:[14px] corner-ss:[14px_bevel]")).toEqual(true);
    expect(html.includes("radius:$cornerRadius corner:$corner")).toEqual(true);
    expect(html.includes('data-support="browser-gated"')).toEqual(true);
    expect(html.includes('data-support-property="corner"')).toEqual(true);
    expect(html.includes('data-support-value="14px bevel"')).toEqual(true);
    expect(html.includes("radius-only placeholder")).toEqual(true);
  });

  it("organizes corner-shape core examples like spacing with concrete groups", () => {
    const html = renderToStaticMarkup(<CornerShapeDemo />);

    expect(countOccurrences(html, 'data-cornershape-example-row=""')).toEqual(6);
    expect(html.includes(">All corners</h4>")).toEqual(true);
    expect(html.includes(">Physical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Logical side shorthands</h4>")).toEqual(true);
    expect(html.includes(">Physical corners</h4>")).toEqual(true);
    expect(html.includes(">Logical corners</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("corner-s-shape:bevel")).toEqual(true);
    expect(html.includes("corner-ss-shape:bevel")).toEqual(true);
    expect(html.includes("corner-shape:[round_scoop_bevel_notch]")).toEqual(true);
  });

  it("uses radius-style corner aliases in authored examples", () => {
    const cornerHtml = renderToStaticMarkup(<CornerDemo />);
    const shapeHtml = renderToStaticMarkup(<CornerShapeDemo />);

    expect(cornerHtml.includes("corner-t:[10px_26px_scoop_notch]")).toEqual(true);
    expect(cornerHtml.includes("corner-top:[10px_26px_scoop_notch]")).toEqual(false);
    expect(shapeHtml.includes("corner-t-shape:[scoop_notch]")).toEqual(true);
    expect(shapeHtml.includes("corner-top-shape:[scoop_notch]")).toEqual(false);
    expect(shapeHtml.includes("corner-tl-shape:superellipse(2)")).toEqual(true);
    expect(shapeHtml.includes("corner-top-left-shape:superellipse(2)")).toEqual(false);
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

    expect(colorHtml.includes('data-reference-subgroup="outline-color"')).toEqual(false);
    expect(colorHtml.includes(">outline-color</p>")).toEqual(false);
    expect(colorHtml.includes("outline-color:red-500/50")).toEqual(true);
    expect(colorHtml.includes("outline-color:$color|white")).toEqual(true);
    expect(colorHtml.includes("outline-color:$value")).toEqual(false);
    expect(countOccurrences(colorHtml, 'data-token="outline-color:$color"')).toEqual(1);
    expect(countOccurrences(colorHtml, 'data-token="outline-color:inherit"')).toEqual(1);

    expect(offsetHtml.includes('data-reference-subgroup="outline-offset"')).toEqual(true);
    expect(offsetHtml.includes(">outline-offset</p>")).toEqual(true);
    expect(offsetHtml.includes("outline-offset:[10px]")).toEqual(true);

    expect(`${outlineHtml}${widthHtml}${styleHtml}${colorHtml}${offsetHtml}`.includes("--T-outline-style")).toEqual(false);
  });

  it("formats outline-color token reference like background-color", () => {
    const html = renderToStaticMarkup(<OutlineColorDemo />);

    expect(html.includes('data-outlinecolor-token-reference=""')).toEqual(false);
    expect(html.includes('data-family="gray"')).toEqual(true);
    expect(html.includes('data-family="red"')).toEqual(true);
    expect(html.includes('data-token-columns="6"')).toEqual(true);
    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes(">CSS color keywords</p>")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
  });
});
