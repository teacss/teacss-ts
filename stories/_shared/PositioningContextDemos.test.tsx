import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { OverlayDemo, ZIndexDemo } from "./PositioningContextDemos";

describe("ZIndexDemo", () => {
  it("organizes examples across z-index authoring forms", () => {
    const html = renderToStaticMarkup(<ZIndexDemo />);

    expect(html.includes("Stacking levels")).toEqual(true);
    expect(html.includes("Auto and negative")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("z:1")).toEqual(true);
    expect(html.includes("z:10")).toEqual(true);
    expect(html.includes("z:100")).toEqual(true);
    expect(html.includes("z:auto")).toEqual(true);
    expect(html.includes("z:-1")).toEqual(true);
    expect(html.includes("z:5")).toEqual(true);
    expect(html.includes("z:[5]")).toEqual(true);
    expect(html.includes("z:$layer")).toEqual(true);
    expect(html.includes("z:inherit")).toEqual(true);
    expect(html.includes("z:initial")).toEqual(true);
    expect(html.includes("z:revert")).toEqual(true);
    expect(html.includes("z:revert-layer")).toEqual(true);
    expect(html.includes("z:unset")).toEqual(true);
  });
});

describe("OverlayDemo", () => {
  it("organizes examples across overlay authoring forms", () => {
    const html = renderToStaticMarkup(<OverlayDemo />);

    expect(html.includes("Top-layer transition states")).toEqual(true);
    expect(html.includes("Authored values")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("overlay:auto")).toEqual(true);
    expect(html.includes("overlay:none")).toEqual(true);
    expect(html.includes("overlay:[auto]")).toEqual(true);
    expect(html.includes("overlay:$overlay")).toEqual(true);
    expect(html.includes("overlay:inherit")).toEqual(true);
    expect(html.includes("overlay:initial")).toEqual(true);
    expect(html.includes("overlay:revert")).toEqual(true);
    expect(html.includes("overlay:revert-layer")).toEqual(true);
    expect(html.includes("overlay:unset")).toEqual(true);
  });
});
