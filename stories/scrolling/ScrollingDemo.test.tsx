import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ScrollMarginDemo, ScrollPaddingDemo } from "./ScrollingDemo";

describe("ScrollMarginDemo", () => {
  it("organizes examples and token references like spacing with separated direction suffixes", () => {
    const html = renderToStaticMarkup(<ScrollMarginDemo />);

    expect(html.includes(">All sides</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Logical edges</h4>")).toEqual(true);
    expect(html.includes(">Physical edges</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-m-x:4x")).toEqual(true);
    expect(html.includes("scroll-m-a:4x")).toEqual(true);
    expect(html.includes("scroll-m-s:4x")).toEqual(true);
    expect(html.includes("scroll-m-t:4x")).toEqual(true);
    expect(html.includes("scroll-mx:4x")).toEqual(false);
    expect(html.includes("scroll-ms:4x")).toEqual(false);
    expect(html.includes('data-reference-subgroup="scroll-m-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-m-a"')).toEqual(true);
    expect(html.includes(">scroll-margin-left + scroll-margin-right</p>")).toEqual(true);
    expect(html.includes(">scroll-margin-inline</p>")).toEqual(true);
  });
});

describe("ScrollPaddingDemo", () => {
  it("organizes examples and token references like spacing with separated direction suffixes", () => {
    const html = renderToStaticMarkup(<ScrollPaddingDemo />);

    expect(html.includes(">All sides</h4>")).toEqual(true);
    expect(html.includes(">Axis pairs</h4>")).toEqual(true);
    expect(html.includes(">Logical edges</h4>")).toEqual(true);
    expect(html.includes(">Physical edges</h4>")).toEqual(true);
    expect(html.includes(">Supported value forms</h4>")).toEqual(true);
    expect(html.includes("scroll-p-x:4x")).toEqual(true);
    expect(html.includes("scroll-p-a:4x")).toEqual(true);
    expect(html.includes("scroll-p-s:4x")).toEqual(true);
    expect(html.includes("scroll-p-t:4x")).toEqual(true);
    expect(html.includes("scroll-px:4x")).toEqual(false);
    expect(html.includes("scroll-ps:4x")).toEqual(false);
    expect(html.includes('data-reference-subgroup="scroll-p-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="scroll-p-a"')).toEqual(true);
    expect(html.includes(">scroll-padding-left + scroll-padding-right</p>")).toEqual(true);
    expect(html.includes(">scroll-padding-inline</p>")).toEqual(true);
  });
});
