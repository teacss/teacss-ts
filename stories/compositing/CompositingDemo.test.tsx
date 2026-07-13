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
    const html = renderToStaticMarkup(<OpacityDemo />) + renderToStaticMarkup(<MixBlendModeDemo />) + renderToStaticMarkup(<BackgroundBlendModeDemo />) + renderToStaticMarkup(<IsolationDemo />);

    expect(html.includes("style=")).toEqual(false);
  });

  it("teaches the supported additive blend mode without plus-darker", () => {
    const html = renderToStaticMarkup(<MixBlendModeDemo />) + renderToStaticMarkup(<BackgroundBlendModeDemo />);

    expect(html.includes("mix-blend-mode:plus-lighter")).toEqual(true);
    expect(html.includes("bg-blend-mode:plus-lighter")).toEqual(true);
    expect(html.includes("plus-darker")).toEqual(false);
  });

  it("marks background plus-lighter as browser-gated while keeping the standard value inspectable", () => {
    const html = renderToStaticMarkup(<BackgroundBlendModeDemo />);

    expect(html.includes('data-support-property="background-blend-mode"')).toEqual(true);
    expect(html.includes('data-support-value="plus-lighter"')).toEqual(true);
    expect(html.includes("bg-blend-mode:plus-lighter")).toEqual(true);
  });

  it("describes non-separable blend modes by source and backdrop components", () => {
    const html = renderToStaticMarkup(<MixBlendModeDemo />);

    expect(html.includes("source hue with backdrop saturation and luminosity")).toEqual(true);
    expect(html.includes("source saturation with backdrop hue and luminosity")).toEqual(true);
    expect(html.includes("source hue and saturation with backdrop luminosity")).toEqual(true);
    expect(html.includes("source luminosity with backdrop hue and saturation")).toEqual(true);
    expect(html.includes("backdrop lightness")).toEqual(false);
  });

  it("does not claim opacity 100 makes authored translucent content opaque", () => {
    const html = renderToStaticMarkup(<OpacityDemo />);

    expect(html.includes("preserving the authored alpha of the element and its descendants")).toEqual(true);
    expect(html.includes("Keeps the whole element fully opaque")).toEqual(false);
    expect(html.includes("fully opaque whole-element states")).toEqual(false);
  });

  it("includes the background color in background layer blending", () => {
    const html = renderToStaticMarkup(<BackgroundBlendModeDemo />);

    expect(html.includes("with the layers below it and, at the bottom, the element&#x27;s background color")).toEqual(true);
  });
});
