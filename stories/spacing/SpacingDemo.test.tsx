import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { InsetDemo, MarginDemo, PaddingDemo, SpaceDemo } from "./SpacingDemo";

describe("spacing demos", () => {
  it("keeps padding examples concrete and class-driven", () => {
    const html = renderToStaticMarkup(<PaddingDemo />);

    expect(html.includes('data-padding-sample="p:2x"')).toEqual(true);
    expect(html.includes("p:2x outline-style:solid outline-width:1")).toEqual(true);
    expect(html.includes("grid-columns:[repeat(4,minmax(0,1fr))]")).toEqual(true);
    expect(html.includes("padding-inline-start:8x")).toEqual(false);
    expect(html.includes("px-start:8x")).toEqual(false);
    expect(html.includes(' style="')).toEqual(false);
  });

  it("keeps margin examples concrete and class-driven", () => {
    const html = renderToStaticMarkup(<MarginDemo />);

    expect(html.includes('data-margin-sample="m-x:auto"')).toEqual(true);
    expect(html.includes('data-margin-sample="m:-1x"')).toEqual(true);
    expect(html.includes("margin-inline-start:6x")).toEqual(false);
    expect(html.includes(' style="')).toEqual(false);
  });

  it("keeps physical and logical inset contexts visible", () => {
    const html = renderToStaticMarkup(<InsetDemo />);

    expect(html.includes("i-x:* writes physical left and right offsets")).toEqual(true);
    expect(html.includes("i-a:4x")).toEqual(true);
    expect(html.includes("i-c:4x")).toEqual(true);
    expect(html.includes("i-t:1/2")).toEqual(true);
    expect(html.includes('data-inset-sample="i-t:1/2"')).toEqual(true);
    expect(html.includes("translate-y:[-50%]")).toEqual(true);
    expect(html.includes('dir="rtl"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl")).toEqual(true);
    expect(html.includes("top:auto")).toEqual(false);
    expect(html.includes(' style="')).toEqual(false);
  });

  it("labels real physical, logical, and reverse child-spacing comparisons", () => {
    const html = renderToStaticMarkup(<SpaceDemo />);

    expect(html.includes('data-space-sample="space-y:2x"')).toEqual(true);
    expect(html.includes('data-space-sample="space-x:4x space-x-reverse"')).toEqual(true);
    expect(html.includes('data-space-sample="space-y:4x space-y-reverse"')).toEqual(true);
    expect(html.includes('data-space-sample="space-a:4x space-a-reverse"')).toEqual(true);
    expect(html.includes('data-space-sample="space-c:4x space-c-reverse"')).toEqual(true);
    expect(html.includes("writing-mode:vertical-rl d:flex flex-direction:row-reverse")).toEqual(true);
    expect(html.includes(' style="')).toEqual(false);
  });
});
