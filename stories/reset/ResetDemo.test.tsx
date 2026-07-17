import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ResetDemo } from "./ResetDemo";

describe("ResetDemo", () => {
  it("documents the reset prefix while explaining that it emits CSS all", () => {
    const html = renderToStaticMarkup(<ResetDemo />);

    expect(html.includes(">reset:initial</code>")).toEqual(true);
    expect(html.includes(">reset:revert-layer</code>")).toEqual(true);
    expect(html.includes(">reset:$reset</code>")).toEqual(true);
    expect(html.includes(">all:initial</code>")).toEqual(false);
    expect(html.includes("all:initial;")).toEqual(true);
    expect(html.includes("CSS all property")).toEqual(true);
  });
});
