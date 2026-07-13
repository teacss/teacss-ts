import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BoxShadowDemo, BoxShadowPositionDemo, RingDemo, ShadowColorDemo, TextShadowDemo } from "./ShadowDemo";

describe("shadow story presentation", () => {
  it("uses TeaCSS classes for ordinary shadow layout and paint", () => {
    const html = renderToStaticMarkup(<BoxShadowDemo />) + renderToStaticMarkup(<BoxShadowPositionDemo />) + renderToStaticMarkup(<RingDemo />) + renderToStaticMarkup(<TextShadowDemo />);

    expect(html.includes(" style=")).toEqual(false);
    expect(html.includes("w:[140px] h:[56px] d:grid place-items:center")).toEqual(true);
    expect(html.includes("font-size:[28px] font-weight:800")).toEqual(true);
  });

  it("keeps color references grouped by theme, CSS colors, supported forms, and global keywords", () => {
    const html = renderToStaticMarkup(<ShadowColorDemo />);

    expect(html.includes(">Theme tokens</h3>")).toEqual(true);
    expect(html.includes(">CSS color keywords</p>")).toEqual(true);
    expect(html.includes(">Supported forms</p>")).toEqual(true);
    expect(html.includes(">Global keywords</p>")).toEqual(true);
  });
});
