import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("presents representative current-element profiles over the shared preflight", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes("reset:html")).toEqual(false);
    expect(html.includes('class="reset:a"')).toEqual(true);
    expect(html.includes('class="reset:input-text"')).toEqual(true);
    expect(html.includes('class="reset:h2" data-reset-profile="h2" role="presentation"')).toEqual(true);
    expect(html.includes('class="reset:li"')).toEqual(true);
    expect(html.includes('data-reset-profile="ol"')).toEqual(true);
    expect(html.includes('data-reset-profile="ul"')).toEqual(true);
    expect(html.includes('data-reset-profile="menu"')).toEqual(true);
    expect(html.includes(">reset:initial</code>")).toEqual(false);
    expect(html.includes(">reset:$reset</code>")).toEqual(false);
    expect(html.includes("CSS all property")).toEqual(false);
    expect(html.includes("reset preflight automatically establishes shared box sizing, zero margin, zero padding, a zero-width solid border, and the document-root and shadow-host baseline")).toEqual(true);
    expect(html.includes("With preflights disabled, only the element-specific declarations are emitted")).toEqual(true);
    expect(html.includes("font: bold 2rem serif")).toEqual(true);
    expect(html.includes("appearance: auto")).toEqual(true);
    expect(html.includes("list-style: disc outside")).toEqual(true);
    expect(html.includes("display: list-item")).toEqual(true);
    expect(html.includes("text-like inputs")).toEqual(true);
    expect(html.includes("generic all reset")).toEqual(true);
  });
});
