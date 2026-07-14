import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundImageDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

function sampleClassNameFor(source: string, token: string) {
  return Array.from(source.matchAll(/class="([^"]+)"/g), (match) => match[1]).find((className) => className.split(" ").includes(token)) ?? "";
}

function countClassTokens(className: string, prefix: string) {
  return className.split(" ").filter((token) => token.startsWith(prefix)).length;
}

describe("Background demos", () => {
  it("uses one non-square intrinsic SVG fixture for position comparisons", () => {
    const html = renderToStaticMarkup(<BackgroundPositionDemo />);

    expect(countOccurrences(html, 'data-background-fixture="intrinsic-asymmetric"')).toEqual(14);
    expect(countOccurrences(html, 'data-dynamic-asset-style=""')).toEqual(14);
    expect(html.includes("data:image/svg+xml")).toEqual(true);
    expect(html.includes("bg-size:[96px_48px]")).toEqual(true);
    expect(html.includes("background-size:96px 48px")).toEqual(false);
  });

  it("uses the same intrinsic SVG fixture for sizing keywords, full, and a two-value comparison", () => {
    const html = renderToStaticMarkup(<BackgroundSizeDemo />);

    expect(countOccurrences(html, 'data-background-fixture="intrinsic-asymmetric"')).toEqual(5);
    expect(html.includes("bg-size:auto")).toEqual(true);
    expect(html.includes("bg-size:cover")).toEqual(true);
    expect(html.includes("bg-size:contain")).toEqual(true);
    expect(html.includes("bg-size:full")).toEqual(true);
    expect(html.includes("bg-size:[100%_100%]")).toEqual(true);
    expect(html.includes("can coincide visually with cover in this wide box")).toEqual(true);
    expect(html.includes("preserveAspectRatio%3D%22none%22")).toEqual(true);
    expect(html.includes("background-size:100%")).toEqual(true);
    expect(html.includes("both box axes")).toEqual(false);
  });

  it("does not mask background-color utilities with duplicate inline colors", () => {
    const html = renderToStaticMarkup(<BackgroundColorDemo />);

    expect(/style="[^"]*background-color:red/.test(html)).toEqual(false);
    expect(/style="[^"]*background-color:rgb\(0,0,0\)/.test(html)).toEqual(false);
    expect(countOccurrences(html, 'data-token="bg-color:$color"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:inherit"')).toEqual(1);
  });

  it("does not let shared swatch utilities override the property-specific sample", () => {
    const colorHtml = renderToStaticMarkup(<BackgroundColorDemo />);
    const clipHtml = renderToStaticMarkup(<BackgroundClipDemo />);
    const variableFallbackClassName = sampleClassNameFor(colorHtml, "bg-color:$surface|white");
    const currentColorClassName = sampleClassNameFor(colorHtml, "bg-color:current");
    const textClipClassName = sampleClassNameFor(clipHtml, "bg-clip:text");

    expect(countClassTokens(variableFallbackClassName, "text-color:")).toEqual(1);
    expect(countClassTokens(currentColorClassName, "text-color:")).toEqual(1);
    expect(countClassTokens(textClipClassName, "w:")).toEqual(1);
    expect(countClassTokens(textClipClassName, "h:")).toEqual(1);
    expect(countClassTokens(textClipClassName, "p:")).toEqual(1);
    expect(countClassTokens(textClipClassName, "border-width:")).toEqual(1);
    expect(countClassTokens(textClipClassName, "text-color:")).toEqual(1);
  });

  it("lists every generated background-color input form exactly once", () => {
    const html = renderToStaticMarkup(<BackgroundColorDemo />);

    expect(countOccurrences(html, 'data-token="bg-color:rgb(0,0,0)"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:[lab(50%_40_59.5)]"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:$color|rgb(0,0,0)"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:current/50"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:$color/50"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-color:[#abc]/30"')).toEqual(1);
    expect(html.includes("Reads background-color from the color CSS variable and applies the authored opacity suffix.")).toEqual(true);
    expect(html.includes("Uses the arbitrary CSS color #abc and applies the authored 30% opacity suffix as the background fill.")).toEqual(true);
    expect(html.includes('data-explain="Uses the arbitrary CSS color #abc]/3')).toEqual(false);
  });

  it("authors static attachment sample content with TeaCSS classes", () => {
    const html = renderToStaticMarkup(<BackgroundAttachmentDemo />);

    expect(countOccurrences(html, 'class="h:[240px] p:2x"')).toEqual(3);
    expect(html.includes("w:[260px] h:[96px] text-color:white overflow-y:auto bg-size:[260px_auto]")).toEqual(true);
    expect(html.includes('style="height:240px;padding:8px"')).toEqual(false);
  });

  it("keeps static sample presentation in TeaCSS classes and only dynamic image assets inline", () => {
    const html = [<BackgroundColorDemo key="color" />, <BackgroundRepeatDemo key="repeat" />, <BackgroundPositionDemo key="position" />, <BackgroundSizeDemo key="size" />, <BackgroundClipDemo key="clip" />, <BackgroundOriginDemo key="origin" />, <BackgroundAttachmentDemo key="attachment" />]
      .map((demo) => renderToStaticMarkup(demo))
      .join("");
    const inlineStyles = Array.from(html.matchAll(/ style="([^"]+)"/g), (match) => match[1]);

    expect(inlineStyles.length > 0).toEqual(true);
    expect(inlineStyles.every((style) => style.startsWith("background-image:"))).toEqual(true);
    expect(inlineStyles.some((style) => /(?:background-size|background-position|background-repeat|background-color|text-shadow|width|height|padding|border|box-sizing|overflow-y):/.test(style))).toEqual(false);
    expect(html.includes("bg-size:[28px_28px] text-color:#18181b bg-color:#f8fafc")).toEqual(true);
    expect(html.includes("w:[188px] h:[72px] p:[12px] border-width:[8px]")).toEqual(true);
    expect(html.includes("w:[220px] h:[64px] text-color:white p:[16px] border-width:[8px]")).toEqual(true);
    expect(html.includes("text-shadow:$demo-transparent-text-shadow|none")).toEqual(true);
  });

  it("uses generated dynamic reference rows instead of hand-authored $value duplicates", () => {
    const html = [<BackgroundRepeatDemo key="repeat" />, <BackgroundPositionDemo key="position" />, <BackgroundSizeDemo key="size" />, <BackgroundClipDemo key="clip" />, <BackgroundOriginDemo key="origin" />, <BackgroundImageDemo key="image" />, <BackgroundAttachmentDemo key="attachment" />]
      .map((demo) => renderToStaticMarkup(demo))
      .join("");

    expect(html.includes("bg-repeat:$repeat")).toEqual(true);
    expect(html.includes("bg-position:$position")).toEqual(true);
    expect(html.includes("bg-size:$size")).toEqual(true);
    expect(html.includes("bg-clip:$clip")).toEqual(true);
    expect(html.includes("bg-origin:$origin")).toEqual(true);
    expect(html.includes("bg-image:$image")).toEqual(true);
    expect(html.includes("bg-attachment:$attachment")).toEqual(true);
    expect(countOccurrences(html, "Moves the background with the element&#x27;s scrollable content.")).toEqual(2);
    expect(html.includes(":$value")).toEqual(false);
  });

  it("keeps background-repeat aliases out of core examples", () => {
    const html = renderToStaticMarkup(<BackgroundRepeatDemo />);
    const examples = html.slice(0, html.indexOf('data-token-reference="collapsed"'));

    expect(examples.includes("bg-repeat:both")).toEqual(false);
    expect(examples.includes("bg-repeat:x")).toEqual(false);
    expect(examples.includes("bg-repeat:y")).toEqual(false);
    expect(examples.includes("bg-repeat:none")).toEqual(false);
    expect(html.includes("Compatibility aliases")).toEqual(true);
    expect(html.includes("Prefer bg-repeat:repeat.")).toEqual(true);
  });
});
