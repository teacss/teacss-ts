import { describe, expect, it } from "bun:test";
import { renderDemo } from "../_shared/renderDemo.testUtils";
import { BlockSizeDemo, HeightDemo, InlineSizeDemo, WidthDemo } from "./SizingDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

function expectNoRemovedLogicalSizingAliases(html: string) {
  expect(html.includes("a-size:1c")).toEqual(false);
  expect(html.includes("a-size:2c")).toEqual(false);
  expect(html.includes("min-a-size:6x")).toEqual(false);
  expect(html.includes("max-a-size:1c")).toEqual(false);
  expect(html.includes("c-size:4x")).toEqual(false);
  expect(html.includes("c-size:8x")).toEqual(false);
  expect(html.includes("min-c-size:6x")).toEqual(false);
  expect(html.includes("max-c-size:4x")).toEqual(false);
}

describe("WidthDemo", () => {
  it("organizes examples by width use case with clear token samples", () => {
    const html = renderDemo(WidthDemo);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred width</h4>")).toEqual(true);
    expect(html.includes(">Minimum width</h4>")).toEqual(true);
    expect(html.includes(">Maximum width</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("w:[120px]")).toEqual(true);
    expect(html.includes("w:$size")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });
});

describe("HeightDemo", () => {
  it("organizes examples by height use case with clear token samples", () => {
    const html = renderDemo(HeightDemo);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred height</h4>")).toEqual(true);
    expect(html.includes(">Minimum height</h4>")).toEqual(true);
    expect(html.includes(">Maximum height</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("h:[72px]")).toEqual(true);
    expect(html.includes("h:$size")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });
});

describe("InlineSizeDemo", () => {
  it("organizes examples by inline-size use case with clear token samples", () => {
    const html = renderDemo(InlineSizeDemo);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred inline size</h4>")).toEqual(true);
    expect(html.includes(">Minimum inline size</h4>")).toEqual(true);
    expect(html.includes(">Maximum inline size</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("inline-size:[120px]")).toEqual(true);
    expect(html.includes("inline-size:$size")).toEqual(true);
    expect(html.includes('data-logical-axis="inline-horizontal"')).toEqual(true);
    expect(html.includes('data-logical-axis="inline-vertical"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("block-size:[44px]")).toEqual(true);
    expect(html.includes("white-space:normal overflow-wrap:anywhere word-break:break-word")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });

  it("uses inline-size logical tokens in examples", () => {
    const html = renderDemo(InlineSizeDemo);

    expect(html.includes("inline-size:1c")).toEqual(true);
    expect(html.includes("inline-size:2c")).toEqual(true);
    expect(html.includes("min-inline-size:6x")).toEqual(true);
    expect(html.includes("min-inline-size:9x")).toEqual(true);
    expect(html.includes("max-inline-size:1c")).toEqual(true);
    expect(html.includes("max-inline-size:2c")).toEqual(true);
    expectNoRemovedLogicalSizingAliases(html);
  });
});

describe("BlockSizeDemo", () => {
  it("organizes examples by block-size use case with clear token samples", () => {
    const html = renderDemo(BlockSizeDemo);

    expect(countOccurrences(html, 'data-sizing-example-row=""')).toEqual(4);
    expect(html.includes(">Preferred block size</h4>")).toEqual(true);
    expect(html.includes(">Minimum block size</h4>")).toEqual(true);
    expect(html.includes(">Maximum block size</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes('data-sizing-example-sample-layout="cards"')).toEqual(true);
    expect(html.includes("block-size:[72px]")).toEqual(true);
    expect(html.includes("block-size:$size")).toEqual(true);
    expect(html.includes('data-logical-axis="block-horizontal"')).toEqual(true);
    expect(html.includes('data-logical-axis="block-vertical"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("inline-size:[44px]")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
    expect(html.includes("<style")).toEqual(false);
  });

  it("uses block-size logical tokens in examples", () => {
    const html = renderDemo(BlockSizeDemo);

    expect(html.includes("block-size:4x")).toEqual(true);
    expect(html.includes("block-size:8x")).toEqual(true);
    expect(html.includes("min-block-size:6x")).toEqual(true);
    expect(html.includes("min-block-size:9x")).toEqual(true);
    expect(html.includes("max-block-size:4x")).toEqual(true);
    expect(html.includes("max-block-size:8x")).toEqual(true);
    expectNoRemovedLogicalSizingAliases(html);
  });
});
