import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ColorInterpolationFiltersDemo, FloodColorDemo, FloodOpacityDemo, LightingColorDemo } from "../filters/FiltersDemo";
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
    const html =
      renderToStaticMarkup(<OpacityDemo />) +
      renderToStaticMarkup(<MixBlendModeDemo />) +
      renderToStaticMarkup(<BackgroundBlendModeDemo />) +
      renderToStaticMarkup(<IsolationDemo />) +
      renderToStaticMarkup(<ColorInterpolationFiltersDemo />) +
      renderToStaticMarkup(<FloodColorDemo />) +
      renderToStaticMarkup(<FloodOpacityDemo />) +
      renderToStaticMarkup(<LightingColorDemo />);

    expect(html.includes("style=")).toEqual(false);
    expect(html.includes("<feFlood")).toEqual(true);
    expect(html.includes("<feDiffuseLighting")).toEqual(true);
    expect(html.includes("color-interpolation-filters:linearRGB")).toEqual(true);
  });
});
