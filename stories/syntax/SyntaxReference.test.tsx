import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SyntaxReference } from "./SyntaxReference";
import segments from "./segments.generated.json";

describe("SyntaxReference", () => {
  it("renders tokenizer colors and layout entirely with TeaCSS utilities", () => {
    const html = renderToStaticMarkup(<SyntaxReference />);
    const tokens = segments.flatMap((section) => section.tokens.map((token) => token.text));

    expect(html.includes("<style")).toEqual(false);
    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("$syntax-property-color:#146de0")).toEqual(true);
    expect(html.includes("$syntax-property-color:#AFCEF6@dark")).toEqual(true);
    expect(html.includes("text-color:$syntax-property-color")).toEqual(true);
    expect(html.includes("bg-color:$syntax-property-color")).toEqual(true);
    expect(html.includes("box-sizing:border-box max-w:full overflow-x:auto")).toEqual(true);
    expect(html.includes("min-w:0 max-w:full overflow-x:auto")).toEqual(true);
    expect(html.match(/data-syntax-section=""/g)?.length).toEqual(19);
    expect(html.match(/data-syntax-description=""/g)?.length).toEqual(19);
    expect(html.includes("Display utilities and bare-value utilities share the same tokenizer roles")).toEqual(true);
    expect(tokens.includes("grid-columns:[1fr_2fr]")).toEqual(true);
    expect(tokens.includes("font-size:[var(--x)]")).toEqual(true);
    expect(tokens.includes("text-overflow:truncate")).toEqual(true);
    expect(tokens.includes("font-style:italic")).toEqual(true);
    expect(tokens.includes("grid-cols:[1fr_2fr]")).toEqual(false);
    expect(tokens.includes("text:[var(--x)]")).toEqual(false);
    expect(html.includes("Pseudo-element conditions start with @::")).toEqual(true);
    expect(html.includes("$syntax-count-color:[color-mix(in_oklab,currentColor_68%,transparent)]")).toEqual(true);
  });
});
