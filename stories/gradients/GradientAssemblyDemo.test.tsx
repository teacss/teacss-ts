import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundGradientDemo, BorderGradientDemo, MaskBorderGradientDemo } from "./GradientAssemblyDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("Gradient assembly demos", () => {
  it("renders the background-gradient page with canonical examples and token reference groups", () => {
    const html = renderToStaticMarkup(<BackgroundGradientDemo />);

    expect(countOccurrences(html, 'data-background-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">background-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="background-gradient"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="repeating-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-group="gradient-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="linear-direction"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="conic-start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radial-conic-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radial-geometry"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="color-interpolation"')).toEqual(true);
    expect(html.includes('data-reference-group="gradient-stops"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="combined-stop"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="disabled-middle-stop"')).toEqual(true);
    expect(html.includes('data-reference-group="bg-scoped-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-gradient-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-indexed-stops"')).toEqual(true);
    expect(html.includes('data-token="bg-gradient:linear"')).toEqual(true);
    expect(html.includes('data-token="g-to:right"')).toEqual(true);
    expect(html.includes('data-token="g-5:none"')).toEqual(true);
    expect(countOccurrences(html, 'data-token="g-to/bg:right"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="g-5/bg:none"')).toEqual(1);
    expect(html.includes('data-token="bg-linear"')).toEqual(false);
    expect(html.includes('aria-label="bg-from:')).toEqual(false);
  });

  it("renders the border-gradient page with scoped overrides and slice-aware examples", () => {
    const html = renderToStaticMarkup(<BorderGradientDemo />);

    expect(countOccurrences(html, 'data-border-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">border-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="border-gradient"')).toEqual(true);
    expect(html.includes('data-reference-group="border-scoped-overrides"')).toEqual(true);
    expect(html.includes('data-token="border-gradient:conic"')).toEqual(true);
    expect(html.includes('data-token="g-to/border:right"')).toEqual(true);
    expect(html.includes("border-width:6 border-style:solid")).toEqual(true);
    expect(html.includes('data-token="border-linear"')).toEqual(false);
    expect(html.includes('aria-label="border-from:')).toEqual(false);
  });

  it("renders the mask-border-gradient page inside the gradients story surface", () => {
    const html = renderToStaticMarkup(<MaskBorderGradientDemo />);

    expect(countOccurrences(html, 'data-mask-border-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">mask-border-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="mask-border-gradient"')).toEqual(true);
    expect(html.includes('data-reference-group="mask-border-scoped-overrides"')).toEqual(true);
    expect(html.includes('data-token="mask-border-gradient:radial"')).toEqual(true);
    expect(html.includes('data-token="g-space/mask-border:oklab"')).toEqual(true);
    expect(html.includes("mask-border-gradient:linear")).toEqual(true);
    expect(html.includes("mask-border:linear")).toEqual(false);
    expect(html.includes("g-0/mask:")).toEqual(false);
  });
});
