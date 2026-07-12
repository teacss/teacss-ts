import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundBlendModeDemo, IsolationDemo, MixBlendModeDemo, OpacityDemo } from "./CompositingDemo";

describe("Compositing demos", () => {
  it("teaches isolation inside a real descendant blending context", () => {
    const html = renderToStaticMarkup(<IsolationDemo />);

    expect(html.match(/data-isolation-scene=""/g)?.length).toEqual(2);
    expect(html.match(/data-isolation-backdrop=""/g)?.length).toEqual(2);
    expect(html.match(/data-isolation-blender=""/g)?.length).toEqual(2);
    expect(html.includes("isolation:auto")).toEqual(true);
    expect(html.includes("isolation:isolate")).toEqual(true);
    expect(html.includes("align-content:between")).toEqual(true);
    expect(html.includes("align-content:space-between")).toEqual(false);
    expect(html.match(/data-isolation-blender="" class="[^"]*mix-blend-mode:multiply/g)?.length).toEqual(2);
    expect(html.includes("auto lets the descendant blend with the scene behind the group")).toEqual(true);
    expect(html.includes("isolate keeps that descendant blend inside the group")).toEqual(true);
  });

  it("uses TeaCSS classes instead of inline layout and paint styles", () => {
    const html = [<OpacityDemo key="opacity" />, <MixBlendModeDemo key="mix" />, <BackgroundBlendModeDemo key="background" />, <IsolationDemo key="isolation" />].map((demo) => renderToStaticMarkup(demo)).join("");

    expect(html.includes("style=")).toEqual(false);
  });
});
