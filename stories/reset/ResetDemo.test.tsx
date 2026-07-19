import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("distinguishes the document preflight from the reset prefix that emits CSS all", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes(">reset:initial</code>")).toEqual(true);
    expect(html.includes(">reset:revert-layer</code>")).toEqual(true);
    expect(html.includes(">reset:$reset</code>")).toEqual(true);
    expect(html.includes(">all:initial</code>")).toEqual(false);
    expect(html.includes("all:initial;")).toEqual(true);
    expect(html.includes("CSS all property")).toEqual(true);
    expect(html.includes("HTML reset through its preflight")).toEqual(true);
    expect(html.includes("for one element")).toEqual(true);
  });
});
