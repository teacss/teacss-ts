import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("presents reset values as current-element profiles", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes('data-reset-placement="html"')).toEqual(true);
    expect(html.includes('class="reset:html"')).toEqual(false);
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
    expect(html.includes("reset preflight only normalizes the universal box model")).toEqual(true);
    expect(html.includes("opt-in element reset bundle")).toEqual(true);
  });
});
