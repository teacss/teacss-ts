import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { InsetDemo } from "../_shared/PositioningContextDemos";
import { MarginDemo, PaddingDemo } from "./SpacingDemo";

describe("PaddingDemo", () => {
  it("omits reference preview labels while keeping concrete padding groups", () => {
    const html = renderToStaticMarkup(<PaddingDemo />);

    expect(html.includes('data-reference-preview=""')).toEqual(false);
    expect(html.includes('data-reference-subgroup="padding"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="padding-inline"')).toEqual(true);
  });
});

describe("MarginDemo", () => {
  it("omits reference preview labels while keeping concrete margin groups", () => {
    const html = renderToStaticMarkup(<MarginDemo />);

    expect(html.includes('data-reference-preview=""')).toEqual(false);
    expect(html.includes('data-family="theme-tokens"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="margin"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="margin-inline"')).toEqual(true);
    expect(html.includes("m:1x")).toEqual(true);
  });
});

describe("InsetDemo", () => {
  it("keeps inset under spacing with logical axis subgroups", () => {
    const html = renderToStaticMarkup(<InsetDemo />);

    expect(html.includes("inset-x:* writes logical inline offsets")).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-x-start"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="inset-y-end"')).toEqual(true);
    expect(html.includes("inset-x-start:2x")).toEqual(true);
    expect(html.includes("inset-y-end:2x")).toEqual(true);
    expect(html.includes("inset-inline:2x")).toEqual(false);
    expect(html.includes("inset-block-start:2x")).toEqual(false);
  });
});
