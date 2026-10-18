import { describe, expect, it } from "bun:test";
import { renderDemo } from "@teacss/storybooks/testing";
import { BackgroundAttachmentDemo, BackgroundClipDemo, BackgroundColorDemo, BackgroundOriginDemo, BackgroundPositionDemo, BackgroundRepeatDemo, BackgroundSizeDemo } from "./BackgroundsDemo";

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
    const html = renderDemo(BackgroundPositionDemo);

    expect(countOccurrences(html, 'data-background-fixture="intrinsic-asymmetric"')).toEqual(14);
    expect(countOccurrences(html, 'data-dynamic-asset-style=""')).toEqual(14);
    expect(html.includes("data:image/svg+xml")).toEqual(true);
    expect(html.includes("bg-size:[96px_48px]")).toEqual(true);
    expect(html.includes("background-size:96px 48px")).toEqual(false);
  });

  it("uses the same intrinsic SVG fixture for sizing keywords, 100%, and a two-value comparison", () => {
    const html = renderDemo(BackgroundSizeDemo);

    expect(countOccurrences(html, 'data-background-fixture="intrinsic-asymmetric"')).toEqual(5);
    expect(html.includes("bg-size:auto")).toEqual(true);
    expect(html.includes("bg-size:cover")).toEqual(true);
    expect(html.includes("bg-size:contain")).toEqual(true);
    expect(html.includes("bg-size:100%")).toEqual(true);
    expect(html.includes("bg-size:[100%_100%]")).toEqual(true);
    expect(html.includes("can coincide visually with cover in this wide box")).toEqual(true);
    expect(html.includes("preserveAspectRatio%3D%22none%22")).toEqual(true);
    expect(html.includes("background-size:100%")).toEqual(true);
    expect(html.includes("both box axes")).toEqual(false);
  });

  it("does not mask background-color utilities with duplicate inline colors", () => {
    const html = renderDemo(BackgroundColorDemo);

    expect(/style="[^"]*background-color:red/.test(html)).toEqual(false);
    expect(/style="[^"]*background-color:rgb\(0,0,0\)/.test(html)).toEqual(false);
  });

  it("does not let shared swatch utilities override the property-specific sample", () => {
    const colorHtml = renderDemo(BackgroundColorDemo);
    const clipHtml = renderDemo(BackgroundClipDemo);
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

  it("authors static attachment sample content with TeaCSS classes", () => {
    const html = renderDemo(BackgroundAttachmentDemo);

    expect(countOccurrences(html, 'class="h:[240px] p:2x"')).toEqual(3);
    expect(html.includes("w:[260px] h:[96px] text-color:primary-000 bg-color:primary-800 overflow-y:auto bg-size:[260px_auto]")).toEqual(true);
    expect(html.includes('style="height:240px;padding:8px"')).toEqual(false);
  });

  it("keeps static sample presentation in TeaCSS classes and only dynamic image assets inline", () => {
    const html = [BackgroundColorDemo, BackgroundRepeatDemo, BackgroundPositionDemo, BackgroundSizeDemo, BackgroundClipDemo, BackgroundOriginDemo, BackgroundAttachmentDemo].map(renderDemo).join("");
    const inlineStyles = Array.from(html.matchAll(/ style="([^"]+)"/g), (match) => match[1]);

    expect(inlineStyles.length > 0).toEqual(true);
    expect(inlineStyles.every((style) => style.startsWith("background-image:"))).toEqual(true);
    expect(inlineStyles.some((style) => /(?:background-size|background-position|background-repeat|background-color|text-shadow|width|height|padding|border|box-sizing|overflow-y):/.test(style))).toEqual(false);
    expect(html.includes("bg-size:[28px_28px] text-color:neutral-950 bg-color:neutral-100")).toEqual(true);
    expect(html.includes("w:[188px] h:[72px] p:[12px] border-width:[8px]")).toEqual(true);
    expect(html.includes("w:[220px] h:[64px] text-color:primary-000 bg-color:primary-800 p:[16px] border-width:[8px]")).toEqual(true);
    expect(html.includes("text-shadow:$demo-transparent-text-shadow|none")).toEqual(true);
  });

  it("keeps removed background-repeat aliases out of the story", () => {
    const html = renderDemo(BackgroundRepeatDemo);
    const examples = html.slice(0, html.indexOf('data-token-reference="collapsed"'));

    expect(examples.includes("bg-repeat:both")).toEqual(false);
    expect(examples.includes("bg-repeat:x")).toEqual(false);
    expect(examples.includes("bg-repeat:y")).toEqual(false);
    expect(examples.includes("bg-repeat:none")).toEqual(false);
    expect(html.includes("Compatibility aliases")).toEqual(false);
    expect(html.includes("Prefer bg-repeat:repeat.")).toEqual(false);
    expect(html.includes("compatibility aliases")).toEqual(false);
  });
});
