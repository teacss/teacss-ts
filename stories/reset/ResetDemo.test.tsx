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
    expect(html.includes("reset preflight automatically establishes the universal box model and the document-root and shadow-host baseline")).toEqual(true);
    expect(html.includes("selected browser defaults")).toEqual(true);
    expect(html.includes("text-like inputs")).toEqual(true);
    expect(html.includes("generic all reset")).toEqual(true);
  });
});
