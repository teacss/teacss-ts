import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("presents reset values as current-element profiles", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes("reset:html")).toEqual(false);
    expect(html.includes('class="reset:a"')).toEqual(true);
    expect(html.includes('class="reset:button"')).toEqual(true);
    expect(html.includes('class="reset:input-text"')).toEqual(true);
    expect(html.includes('class="reset:select"')).toEqual(true);
    expect(html.includes('class="reset:textarea"')).toEqual(true);
    expect(html.includes('class="reset:h2"')).toEqual(true);
    expect(html.includes('class="reset:h2" data-reset-profile="h2" role="presentation"')).toEqual(true);
    expect(html.includes('class="reset:li"')).toEqual(true);
    expect(html.includes('class="reset:ol"')).toEqual(true);
    expect(html.includes('class="reset:ul"')).toEqual(true);
    expect(html.includes('class="reset:menu"')).toEqual(true);
    expect(html.includes('data-reset-profile="li"')).toEqual(true);
    expect(html.includes('data-reset-profile="ul"')).toEqual(true);
    expect(html.includes(">reset:initial</code>")).toEqual(false);
    expect(html.includes(">reset:$reset</code>")).toEqual(false);
    expect(html.includes("CSS all property")).toEqual(false);
    expect(html.includes("current element")).toEqual(true);
    expect(html.includes("reset preflight automatically establishes shared box sizing, zero margin, zero padding, a zero-width solid border, and the document-root and shadow-host baseline")).toEqual(true);
    expect(html.includes("layer on top of the standard reset preflight")).toEqual(true);
    expect(html.includes("With preflights disabled, only the element-specific declarations are emitted")).toEqual(true);
    expect(html.includes("provide an equivalent baseline when a complete reset is required")).toEqual(true);
    expect(html.includes("remain available when preflights are disabled")).toEqual(false);
    expect(html.includes("margin: 24px")).toEqual(false);
    expect(html.includes("box-sizing: content-box")).toEqual(false);
    expect(html.includes("padding: 8px 12px")).toEqual(false);
    expect(html.includes("border: 2px solid currentColor")).toEqual(false);
    expect(html.includes("font: bold 2rem serif")).toEqual(true);
    expect(html.includes("appearance: auto")).toEqual(true);
    expect(html.includes("list-style: disc outside")).toEqual(true);
    expect(html.includes("display: list-item")).toEqual(true);
    expect(html.includes("selected browser defaults")).toEqual(true);
    expect(html.includes("text-like inputs")).toEqual(true);
    expect(html.includes("generic all reset")).toEqual(true);
  });
});
