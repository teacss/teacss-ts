import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, WidthDemo } from "./SizingDemo";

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
    expect(html.includes("w:$size")).toEqual(true);
    expect(html.includes("w:contain")).toEqual(true);
    expect(html.includes("min-w:auto")).toEqual(true);
    expect(html.includes("max-w:none")).toEqual(true);
    expect(html.includes("max-w:auto")).toEqual(false);
    expect(html.includes("corresponding containing-block dimension")).toEqual(true);
    expect(html.includes("Sets width to the fixed pixel length 1px.")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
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
    expect(html.includes("h:$size")).toEqual(true);
    expect(html.includes("h:contain")).toEqual(true);
    expect(html.includes("min-h:auto")).toEqual(true);
    expect(html.includes("max-h:none")).toEqual(true);
    expect(html.includes("max-h:auto")).toEqual(false);
    expect(html.includes("Sets height to the fixed pixel length 1px.")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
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
    expect(html.includes("a-size:[120px]")).toEqual(true);
    expect(html.includes("a-size:$size")).toEqual(true);
    expect(html.includes('data-logical-axis="inline-horizontal"')).toEqual(true);
    expect(html.includes('data-logical-axis="inline-vertical"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("c-size:[44px]")).toEqual(true);
    expect(html.includes("white-space:normal overflow-wrap:anywhere word-break:break-word")).toEqual(true);
    expect(html.includes("Sets inline size to the fixed pixel length 1px.")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });

  it("groups token references by concrete inline-size property", () => {
    const html = renderToStaticMarkup(<InlineSizeDemo />);

    expect(html.includes('data-reference-subgroup="inline-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-inline-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-inline-size"')).toEqual(true);
  });

  it("uses a-size logical tokens in examples and references", () => {
    const html = renderToStaticMarkup(<InlineSizeDemo />);

    expect(html.includes("a-size:1c")).toEqual(true);
    expect(html.includes("a-size:2c")).toEqual(true);
    expect(html.includes("min-a-size:6x")).toEqual(true);
    expect(html.includes("min-a-size:9x")).toEqual(true);
    expect(html.includes("max-a-size:1c")).toEqual(true);
    expect(html.includes("max-a-size:2c")).toEqual(true);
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
    expect(html.includes("c-size:[72px]")).toEqual(true);
    expect(html.includes("c-size:$size")).toEqual(true);
    expect(html.includes('data-logical-axis="block-horizontal"')).toEqual(true);
    expect(html.includes('data-logical-axis="block-vertical"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("a-size:[44px]")).toEqual(true);
    expect(html.includes("Sets block size to the fixed pixel length 1px.")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });

  it("groups token references by concrete block-size property", () => {
    const html = renderToStaticMarkup(<BlockSizeDemo />);

    expect(html.includes('data-reference-subgroup="block-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="min-block-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="max-block-size"')).toEqual(true);
  });

  it("uses c-size logical tokens in examples and references", () => {
    const html = renderToStaticMarkup(<BlockSizeDemo />);

    expect(html.includes("c-size:4x")).toEqual(true);
    expect(html.includes("c-size:8x")).toEqual(true);
    expect(html.includes("min-c-size:6x")).toEqual(true);
    expect(html.includes("min-c-size:9x")).toEqual(true);
    expect(html.includes("max-c-size:4x")).toEqual(true);
    expect(html.includes("max-c-size:8x")).toEqual(true);
    expectNoDeprecatedLogicalSizingAliases(html);
  });
});
