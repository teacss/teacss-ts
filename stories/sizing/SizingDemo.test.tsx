import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MinIntrinsicSizingDemo, WidthDemo } from "./SizingDemo";

const sizingTable = tables.sizing as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => sizingTable[property]?.map((row) => row.class) ?? [];

function expectGeneratedTokens(property: string, html: string) {
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token}"`));
  expect(missingTokens).toEqual([]);
}

function expectCommonSizingStory(html: string, title: string) {
  expect(html.includes(`>${title}</h2>`)).toEqual(true);
  expect(html.includes(`aria-label="Description"`)).toEqual(true);
  expect(html.includes(">Core examples</span>")).toEqual(true);
  expect(html.includes(">Token reference</span>")).toEqual(true);
  expect(html.match(/data-sizing-example-row=""/g)?.length).toEqual(1);
  expect(html.includes('data-sizing-example-list=""')).toEqual(true);
  expect(html.includes("grid-template-columns: minmax(220px, 0.8fr) minmax(280px, 1.2fr)")).toEqual(true);
  expect(html.includes("Complete list of")).toEqual(true);
  expect(html.includes("data-token-columns=")).toEqual(false);
}

function expectDimensionalReferenceFamilies(html: string) {
  expect(html.includes('data-family="theme-size-scale"')).toEqual(true);
  expect(html.includes('data-family="numeric-length-forms"')).toEqual(true);
  expect(html.includes('data-family="keyword-values"')).toEqual(true);
  expect(html.includes('data-family="viewport-units"')).toEqual(true);
  expect(html.includes('data-family="variables-and-arbitrary-values"')).toEqual(true);
  expect(html.includes('data-family="reset-values"')).toEqual(true);
}

function styleForClass(html: string, className: string) {
  const pattern = new RegExp(`class="${className.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}" style="([^"]*)"`);
  return pattern.exec(html)?.[1] ?? "";
}

test("width story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<WidthDemo />);

  expectGeneratedTokens("width", html);
  expectCommonSizingStory(html, "width");
  expectDimensionalReferenceFamilies(html);
  expect(html.includes("w: / min-w: / max-w:")).toEqual(true);
  expect(html.includes('data-reference-group="width"')).toEqual(false);
  expect(html.includes('data-token="w:1c"')).toEqual(true);
  expect(html.includes('data-token="min-w:1c"')).toEqual(true);
  expect(html.includes('data-token="max-w:1c"')).toEqual(true);
  expect(html.includes('data-token="max-w:none"')).toEqual(true);
  expect(html.includes('class="w:1x"')).toEqual(true);
  expect(html.includes('class="w:9x"')).toEqual(true);
  expect(html.includes('class="w:1/2"')).toEqual(true);
  expect(html.includes('class="w:full"')).toEqual(true);
  expect(html.includes('class="min-w:6x"')).toEqual(true);
  expect(html.includes('class="min-w:9x"')).toEqual(true);
  expect(html.includes('class="max-w:10"')).toEqual(true);
  expect(html.includes('class="max-w:1c"')).toEqual(true);
  expect(styleForClass(html, "w:1x").includes("width:")).toEqual(false);
  expect(styleForClass(html, "min-w:6x").includes("min-width:")).toEqual(false);
  expect(styleForClass(html, "max-w:10").includes("max-width:")).toEqual(false);
});

test("height story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<HeightDemo />);

  expectGeneratedTokens("height", html);
  expectCommonSizingStory(html, "height");
  expectDimensionalReferenceFamilies(html);
  expect(html.includes("h: / min-h: / max-h:")).toEqual(true);
  expect(html.includes('data-reference-group="height"')).toEqual(false);
  expect(html.includes('data-token="h:1c"')).toEqual(true);
  expect(html.includes('data-token="min-h:1c"')).toEqual(true);
  expect(html.includes('data-token="max-h:1c"')).toEqual(true);
  expect(html.includes('data-token="max-h:none"')).toEqual(true);
  expect(html.includes('class="h:4x"')).toEqual(true);
  expect(html.includes('class="h:6x"')).toEqual(true);
  expect(html.includes('class="h:9x"')).toEqual(true);
  expect(html.includes('class="min-h:6x"')).toEqual(true);
  expect(html.includes('class="min-h:9x"')).toEqual(true);
  expect(html.includes('class="max-h:4x overflow:hidden"')).toEqual(true);
  expect(html.includes('class="max-h:8x overflow:hidden"')).toEqual(true);
  expect(styleForClass(html, "h:4x").includes("height:")).toEqual(false);
  expect(styleForClass(html, "min-h:6x").includes("min-height:")).toEqual(false);
  expect(styleForClass(html, "max-h:4x overflow:hidden").includes("max-height:")).toEqual(false);
});

test("inline-size story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<InlineSizeDemo />);

  expectGeneratedTokens("inline-size", html);
  expectCommonSizingStory(html, "inline-size");
  expectDimensionalReferenceFamilies(html);
  expect(html.includes("x-size: / min-x-size: / max-x-size:")).toEqual(true);
  expect(html.includes('data-reference-group="inline-size"')).toEqual(false);
  expect(html.includes('data-token="x-size:1c"')).toEqual(true);
  expect(html.includes('data-token="min-x-size:1c"')).toEqual(true);
  expect(html.includes('data-token="max-x-size:1c"')).toEqual(true);
  expect(html.includes('data-token="max-x-size:none"')).toEqual(true);
  expect(html.includes('class="x-size:1c"')).toEqual(true);
  expect(html.includes('class="x-size:2c"')).toEqual(true);
  expect(html.includes('class="min-x-size:6x"')).toEqual(true);
  expect(html.includes('class="min-x-size:9x"')).toEqual(true);
  expect(html.includes('class="max-x-size:1c"')).toEqual(true);
  expect(html.includes('class="max-x-size:2c"')).toEqual(true);
  expect(html.includes('data-token="inline-size:')).toEqual(false);
  expect(html.includes('data-token="min-inline-size:')).toEqual(false);
  expect(html.includes('data-token="max-inline-size:')).toEqual(false);
  expect(styleForClass(html, "x-size:1c").includes("inline-size:")).toEqual(false);
  expect(styleForClass(html, "min-x-size:6x").includes("min-inline-size:")).toEqual(false);
  expect(styleForClass(html, "max-x-size:1c").includes("max-inline-size:")).toEqual(false);
});

test("block-size story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<BlockSizeDemo />);

  expectGeneratedTokens("block-size", html);
  expectCommonSizingStory(html, "block-size");
  expectDimensionalReferenceFamilies(html);
  expect(html.includes("y-size: / min-y-size: / max-y-size:")).toEqual(true);
  expect(html.includes('data-reference-group="block-size"')).toEqual(false);
  expect(html.includes('data-token="y-size:1c"')).toEqual(true);
  expect(html.includes('data-token="min-y-size:1c"')).toEqual(true);
  expect(html.includes('data-token="max-y-size:1c"')).toEqual(true);
  expect(html.includes('data-token="max-y-size:none"')).toEqual(true);
  expect(html.includes('class="y-size:4x"')).toEqual(true);
  expect(html.includes('class="y-size:8x"')).toEqual(true);
  expect(html.includes('class="min-y-size:6x"')).toEqual(true);
  expect(html.includes('class="min-y-size:9x"')).toEqual(true);
  expect(html.includes('class="max-y-size:4x overflow:hidden"')).toEqual(true);
  expect(html.includes('class="max-y-size:8x overflow:hidden"')).toEqual(true);
  expect(html.includes('data-token="block-size:')).toEqual(false);
  expect(html.includes('data-token="min-block-size:')).toEqual(false);
  expect(html.includes('data-token="max-block-size:')).toEqual(false);
  expect(styleForClass(html, "y-size:4x").includes("block-size:")).toEqual(false);
  expect(styleForClass(html, "min-y-size:6x").includes("min-block-size:")).toEqual(false);
  expect(styleForClass(html, "max-y-size:4x overflow:hidden").includes("max-block-size:")).toEqual(false);
});

test("min-intrinsic-sizing story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<MinIntrinsicSizingDemo />);

  expectGeneratedTokens("min-intrinsic-sizing", html);
  expectCommonSizingStory(html, "min-intrinsic-sizing");
  expect(html.includes("min-intrinsic-sizing:")).toEqual(true);
  expect(html.includes('data-family="keyword-values"')).toEqual(true);
  expect(html.includes('data-family="global-keywords"')).toEqual(true);
  expect(html.includes('data-family="arbitrary-values"')).toEqual(true);
  expect(html.includes('data-token="min-intrinsic-sizing:legacy"')).toEqual(true);
  expect(html.includes('data-token="min-intrinsic-sizing:zero-if-scroll"')).toEqual(true);
  expect(html.includes('data-token="min-intrinsic-sizing:zero-if-extrinsic"')).toEqual(true);
  expect(html.includes('data-token="min-intrinsic-sizing:[zero-if-scroll_zero-if-extrinsic]"')).toEqual(true);
  expect(html.includes('class="min-intrinsic-sizing:legacy"')).toEqual(true);
  expect(html.includes('class="min-intrinsic-sizing:zero-if-scroll"')).toEqual(true);
  expect(html.includes('class="min-intrinsic-sizing:zero-if-extrinsic"')).toEqual(true);
  expect(html.includes('data-reference-group="min-intrinsic-sizing"')).toEqual(false);
});

test("interpolate-size story follows the padding-style example and reference layout", () => {
  const html = renderToStaticMarkup(<InterpolateSizeDemo />);

  expectGeneratedTokens("interpolate-size", html);
  expectCommonSizingStory(html, "interpolate-size");
  expect(html.includes("interpolate-size:")).toEqual(true);
  expect(html.includes('data-family="keyword-values"')).toEqual(true);
  expect(html.includes('data-family="global-keywords"')).toEqual(true);
  expect(html.includes('data-family="arbitrary-values"')).toEqual(false);
  expect(html.includes('data-token="interpolate-size:numeric-only"')).toEqual(true);
  expect(html.includes('data-token="interpolate-size:allow-keywords"')).toEqual(true);
  expect(html.includes('data-token="interpolate-size:inherit"')).toEqual(true);
  expect(html.includes('data-token="interpolate-size:unset"')).toEqual(true);
  expect(html.includes('class="interpolate-size:numeric-only"')).toEqual(true);
  expect(html.includes('class="interpolate-size:allow-keywords"')).toEqual(true);
  expect(html.includes('data-reference-group="interpolate-size"')).toEqual(false);
});
