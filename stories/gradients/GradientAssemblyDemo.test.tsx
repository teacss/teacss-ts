import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundGradientDemo, BorderGradientDemo } from "./GradientAssemblyDemo";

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
    expect(html.includes('data-reference-subgroup="stop-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="combined-stop"')).toEqual(false);
    expect(html.includes('data-reference-subgroup="stop-disable"')).toEqual(true);
    expect(html.includes('data-reference-group="bg-scoped-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-gradient-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-indexed-stops"')).toEqual(true);
    expect(html.includes('data-token="bg-gradient:linear"')).toEqual(true);
    expect(html.includes('data-token="g-to:right"')).toEqual(true);
    expect(html.includes('data-token="g-to:45deg"')).toEqual(true);
    expect(html.includes('data-token="g-to:$direction"')).toEqual(true);
    expect(html.includes('data-token="g-from:$angle"')).toEqual(true);
    expect(html.includes('data-token="g-at:$position"')).toEqual(true);
    expect(html.includes('data-token="g-shape:$shape"')).toEqual(true);
    expect(html.includes('data-token="g-angle:45deg"')).toEqual(false);
    expect(html.includes('data-token="g-5-color:teal-500"')).toEqual(true);
    expect(html.includes('data-token="g-5-position:50%"')).toEqual(true);
    expect(html.includes('data-token="g-5-offset:50%"')).toEqual(false);
    expect(countOccurrences(html, 'data-token="bg-g-to:right"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-g-5-color:teal-500"')).toEqual(1);
    expect(html.includes('data-token="g-5:none"')).toEqual(true);
    expect(countOccurrences(html, 'data-token="bg-g-5:none"')).toEqual(1);
    expect(html.includes('data-token="bg-linear"')).toEqual(false);
    expect(html.includes('aria-label="bg-from:')).toEqual(false);
    expect(html.includes("bg-gradient:linear g-to:right g-0-color:teal-500 g-9-color:pink-500")).toEqual(true);
    expect(html.includes("bg-gradient:linear g-0-color:teal-500 g-5-color:amber-400 g-5-position:50% bg-g-5:none g-9-color:pink-600")).toEqual(true);
    expect(html.includes("bg-gradient:linear g-0:none g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9:none")).toEqual(true);
  });

  it("gives the transparent repeating radial example a contrasting base color", () => {
    const html = renderToStaticMarkup(<BackgroundGradientDemo />);

    expect(html.includes("bg-gradient:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:transparent g-9-position:52%")).toEqual(true);
  });

  it("renders the border-gradient page with scoped overrides and slice-aware examples", () => {
    const html = renderToStaticMarkup(<BorderGradientDemo />);

    expect(countOccurrences(html, 'data-border-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">border-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="border-gradient"')).toEqual(true);
    expect(html.includes('data-reference-group="border-scoped-overrides"')).toEqual(true);
    expect(html.includes('data-token="border-gradient:conic"')).toEqual(true);
    expect(html.includes('data-token="g-to:right"')).toEqual(true);
    expect(html.includes('data-token="g-5-color:teal-500"')).toEqual(true);
    expect(html.includes('data-token="g-5-position:50%"')).toEqual(true);
    expect(html.includes('data-token="g-5-offset:50%"')).toEqual(false);
    expect(html.includes('data-token="g-5:none"')).toEqual(true);
    expect(html.includes('data-token="border-g-to:right"')).toEqual(true);
    expect(html.includes("border-width:6 border-style:solid")).toEqual(true);
    expect(html.includes('data-token="border-linear"')).toEqual(false);
    expect(html.includes('aria-label="border-from:')).toEqual(false);
  });

  it("uses opaque contrasting stops for the border repeating radial example", () => {
    const html = renderToStaticMarkup(<BorderGradientDemo />);

    expect(html.includes("border-gradient:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-0-color:white g-9-color:slate-950 g-9-position:52%")).toEqual(true);
  });
});
