import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FlexDirectionDemo } from "./FlexboxDemo";

describe("FlexDirectionDemo", () => {
  it("organizes examples across implemented flex-direction forms", () => {
    const html = renderToStaticMarkup(<FlexDirectionDemo />);

    expect(html.includes("Inline axis")).toEqual(true);
    expect(html.includes("Block axis")).toEqual(true);
    expect(html.includes("Bare shorthands")).toEqual(true);
    expect(html.includes("flex-direction:row")).toEqual(true);
    expect(html.includes("flex-direction:row-reverse")).toEqual(true);
    expect(html.includes("flex-direction:column")).toEqual(true);
    expect(html.includes("flex-direction:column-reverse")).toEqual(true);
    expect(html.includes("flex-row")).toEqual(true);
    expect(html.includes("flex-row-reverse")).toEqual(true);
    expect(html.includes("flex-column")).toEqual(true);
    expect(html.includes("flex-column-reverse")).toEqual(true);
    expect(html.includes("CSS keywords")).toEqual(true);
    expect(html.includes("Supported forms")).toEqual(true);
  });
});
