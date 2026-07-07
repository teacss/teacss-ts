import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, InterpolateSizeDemo, MinIntrinsicSizingDemo, WidthDemo } from "./SizingDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

function expectNoDeprecatedLogicalSizingAliases(html: string) {
  expect(html.includes("inline-size:1c")).toEqual(false);
  expect(html.includes("inline-size:2c")).toEqual(false);
  expect(html.includes("min-inline-size:6x")).toEqual(false);
  expect(html.includes("max-inline-size:1c")).toEqual(false);
  expect(html.includes("block-size:4x")).toEqual(false);
  expect(html.includes("block-size:8x")).toEqual(false);
  expect(html.includes("min-block-size:6x")).toEqual(false);
  expect(html.includes("max-block-size:4x")).toEqual(false);
}

describe("WidthDemo", () => {
  it("organizes examples by width use case with clear token samples", () => {
    const html = renderToStaticMarkup(<WidthDemo />);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred width</h4>")).toEqual(true);
    expect(html.includes(">Minimum width</h4>")).toEqual(true);
    expect(html.includes(">Maximum width</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("w:[120px]")).toEqual(true);
    expect(html.includes("w:$value")).toEqual(true);
  });

  it("groups token references by concrete width property", () => {
    const html = renderToStaticMarkup(<WidthDemo />);

    expect(html.includes('data-reference-subgroup="width"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-width"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-width"')).toEqual(true);
  });
});

describe("HeightDemo", () => {
  it("organizes examples by height use case with clear token samples", () => {
    const html = renderToStaticMarkup(<HeightDemo />);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred height</h4>")).toEqual(true);
    expect(html.includes(">Minimum height</h4>")).toEqual(true);
    expect(html.includes(">Maximum height</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("h:[72px]")).toEqual(true);
    expect(html.includes("h:$value")).toEqual(true);
  });

  it("groups token references by concrete height property", () => {
    const html = renderToStaticMarkup(<HeightDemo />);

    expect(html.includes('data-reference-subgroup="height"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-height"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-height"')).toEqual(true);
  });
});

describe("InlineSizeDemo", () => {
  it("organizes examples by inline-size use case with clear token samples", () => {
    const html = renderToStaticMarkup(<InlineSizeDemo />);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred inline size</h4>")).toEqual(true);
    expect(html.includes(">Minimum inline size</h4>")).toEqual(true);
    expect(html.includes(">Maximum inline size</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("x-size:[120px]")).toEqual(true);
    expect(html.includes("x-size:$value")).toEqual(true);
  });

  it("groups token references by concrete inline-size property", () => {
    const html = renderToStaticMarkup(<InlineSizeDemo />);

    expect(html.includes('data-reference-subgroup="inline-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-inline-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-inline-size"')).toEqual(true);
  });

  it("uses x-size logical tokens in examples and references", () => {
    const html = renderToStaticMarkup(<InlineSizeDemo />);

    expect(html.includes("x-size:1c")).toEqual(true);
    expect(html.includes("x-size:2c")).toEqual(true);
    expect(html.includes("min-x-size:6x")).toEqual(true);
    expect(html.includes("min-x-size:9x")).toEqual(true);
    expect(html.includes("max-x-size:1c")).toEqual(true);
    expect(html.includes("max-x-size:2c")).toEqual(true);
    expectNoDeprecatedLogicalSizingAliases(html);
  });
});

describe("BlockSizeDemo", () => {
  it("organizes examples by block-size use case with clear token samples", () => {
    const html = renderToStaticMarkup(<BlockSizeDemo />);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred block size</h4>")).toEqual(true);
    expect(html.includes(">Minimum block size</h4>")).toEqual(true);
    expect(html.includes(">Maximum block size</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("y-size:[72px]")).toEqual(true);
    expect(html.includes("y-size:$value")).toEqual(true);
  });

  it("groups token references by concrete block-size property", () => {
    const html = renderToStaticMarkup(<BlockSizeDemo />);

    expect(html.includes('data-reference-subgroup="block-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-block-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-block-size"')).toEqual(true);
  });

  it("uses y-size logical tokens in examples and references", () => {
    const html = renderToStaticMarkup(<BlockSizeDemo />);

    expect(html.includes("y-size:4x")).toEqual(true);
    expect(html.includes("y-size:8x")).toEqual(true);
    expect(html.includes("min-y-size:6x")).toEqual(true);
    expect(html.includes("min-y-size:9x")).toEqual(true);
    expect(html.includes("max-y-size:4x")).toEqual(true);
    expect(html.includes("max-y-size:8x")).toEqual(true);
    expectNoDeprecatedLogicalSizingAliases(html);
  });
});

describe("MinIntrinsicSizingDemo", () => {
  it("renders an effective min-content contribution example", () => {
    const html = renderToStaticMarkup(<MinIntrinsicSizingDemo />);

    expect(html.includes('data-min-intrinsic-sizing-example=""')).toEqual(true);
    expect(html.includes('data-min-intrinsic-sizing-scroll-case=""')).toEqual(true);
    expect(html.includes('data-min-intrinsic-sizing-support="unsupported"')).toEqual(true);
    expect(html.includes('class="min-intrinsic-sizing:zero-if-scroll"')).toEqual(true);
    expect(html.includes("inline-size: min-content;")).toEqual(true);
    expect(html.includes("overflow: auto;")).toEqual(true);
    expect(html.includes("@supports (min-intrinsic-sizing: zero-if-scroll)")).toEqual(true);
  });
});

describe("InterpolateSizeDemo", () => {
  it("renders an effective intrinsic size transition example", () => {
    const html = renderToStaticMarkup(<InterpolateSizeDemo />);

    expect(html.includes('data-interpolate-size-example=""')).toEqual(true);
    expect(html.includes('data-interpolate-size-toggle=""')).toEqual(true);
    expect(html.includes('data-interpolate-size-panel=""')).toEqual(true);
    expect(html.includes('class="interpolate-size:allow-keywords"')).toEqual(true);
    expect(html.includes("block-size: max-content;")).toEqual(true);
  });
});
