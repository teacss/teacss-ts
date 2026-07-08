import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { InsetDemo, MarginDemo, PaddingDemo } from "./SpacingDemo";

describe("PaddingDemo", () => {
  it("omits reference preview labels while keeping concrete padding groups", () => {
    const html = renderToStaticMarkup(<PaddingDemo />);

    expect(html.includes('data-reference-preview=""')).toEqual(false);
    expect(html.includes('data-reference-subgroup="padding"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="p-t"')).toEqual(true);
    expect(html.includes(">padding-inline</p>")).toEqual(true);
    expect(html.includes(">padding-inline-start</p>")).toEqual(true);
    expect(html.includes(">padding-top</p>")).toEqual(true);
    expect(html.includes(">p-x</p>")).toEqual(false);
    expect(html.includes(">p-s</p>")).toEqual(false);
    expect(html.includes(">p-t</p>")).toEqual(false);
    expect(html.includes("p-s:8x")).toEqual(true);
    expect(html.includes("p-t:6x")).toEqual(true);
    expect(html.includes("padding-inline-start:8x")).toEqual(false);
    expect(html.includes("px-start:8x")).toEqual(false);
    expect(html.includes("pt:6x")).toEqual(false);
  });
});

describe("MarginDemo", () => {
  it("omits reference preview labels while keeping concrete margin groups", () => {
    const html = renderToStaticMarkup(<MarginDemo />);

    expect(html.includes('data-reference-preview=""')).toEqual(false);
    expect(html.includes('data-family="theme-tokens"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="margin"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-x"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="m-t"')).toEqual(true);
    expect(html.includes(">margin-inline</p>")).toEqual(true);
    expect(html.includes(">margin-inline-start</p>")).toEqual(true);
    expect(html.includes(">margin-top</p>")).toEqual(true);
    expect(html.includes(">m-x</p>")).toEqual(false);
    expect(html.includes(">m-s</p>")).toEqual(false);
    expect(html.includes(">m-t</p>")).toEqual(false);
    expect(html.includes("m:1x")).toEqual(true);
    expect(html.includes("m-s:6x")).toEqual(true);
    expect(html.includes("m-t:6x")).toEqual(true);
    expect(html.includes("margin-inline-start:6x")).toEqual(false);
    expect(html.includes("mx-start:6x")).toEqual(false);
    expect(html.includes("mt:6x")).toEqual(false);
  });
});

describe("InsetDemo", () => {
  it("keeps inset under spacing with physical pairs and logical axis subgroups", () => {
    const html = renderToStaticMarkup(<InsetDemo />);

    expect(html.includes("All sides")).toEqual(true);
    expect(html.includes("Physical edges")).toEqual(true);
    expect(html.includes("Supported value forms")).toEqual(true);
    expect(html.includes("i-x:* writes physical left and right offsets")).toEqual(true);
    expect(html.includes("i-a:4x")).toEqual(true);
    expect(html.includes("i-c:4x")).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-s"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="i-d"')).toEqual(true);
    expect(html.includes(">inset-inline-start</p>")).toEqual(true);
    expect(html.includes(">inset-block-end</p>")).toEqual(true);
    expect(html.includes("i:4x")).toEqual(true);
    expect(html.includes("i-r:2x")).toEqual(true);
    expect(html.includes("i-s:2x")).toEqual(true);
    expect(html.includes("i-d:2x")).toEqual(true);
    expect(html.includes("i-t:auto")).toEqual(true);
    expect(html.includes("i-t:1/2")).toEqual(true);
    expect(html.includes("i-t:full")).toEqual(false);
    expect(html.includes("top:auto")).toEqual(false);
    expect(html.includes("right:2x")).toEqual(false);
    expect(html.includes("inset-inline-start:2x")).toEqual(false);
    expect(html.includes("inset-block-end:2x")).toEqual(false);
    expect(html.includes("inset-x-start:2x")).toEqual(false);
    expect(html.includes("inset-y-end:2x")).toEqual(false);
  });
});
