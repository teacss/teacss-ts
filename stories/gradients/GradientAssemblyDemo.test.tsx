import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { BackgroundGradientDemo, BorderGradientDemo, CommonGradientDemo, MaskGradientDemo } from "./GradientAssemblyDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("Gradient assembly demos", () => {
  it("renders shared gradient components and indexed stops in their own page", () => {
    const html = renderToStaticMarkup(<CommonGradientDemo />);

    expect(countOccurrences(html, 'data-common-gradient-example-row=""')).toEqual(2);
    expect(html.includes(">common-gradient</h2>")).toEqual(true);
    expect(html.includes("g-1 ... g-9 shared stops")).toEqual(true);
    expect(html.includes("Index 1 defaults to 0%, index 5 to 50%, and index 9 to 100%; indexes 2 through 8 keep their tens-percentage defaults.")).toEqual(true);
    expect(html.includes("g-0 ... g-9 shared stops")).toEqual(false);
    expect(html.includes('data-reference-group="shared-gradient-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="linear-to"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="linear-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radial-shape-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="radial-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="conic-pivot"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="conic-start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="color-interpolation"')).toEqual(true);
    expect(html.includes('data-reference-group="shared-indexed-stops"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="linear-radial-stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="conic-stop-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-disable"')).toEqual(true);
    expect(html.includes('data-token="g-to:right"')).toEqual(true);
    expect(html.includes('data-token="g-angle:45deg"')).toEqual(true);
    expect(html.includes('data-token="g-from:$from"')).toEqual(true);
    expect(html.includes('data-token="g-at:$at"')).toEqual(true);
    expect(html.includes('data-token="g-pivot:$pivot"')).toEqual(true);
    expect(html.includes('data-token="g-shape:$shape"')).toEqual(true);
    expect(html.includes('data-token="g-in:$in"')).toEqual(true);
    expect(html.includes("g-to:$to|[to_right]")).toEqual(true);
    expect(html.includes("g-from:$from|[from_45deg]")).toEqual(true);
    expect(html.includes("g-at:$at|[at_center]")).toEqual(true);
    expect(html.includes("g-pivot:$pivot|[at_center]")).toEqual(true);
    expect(html.includes("g-shape:$shape|[circle_closest-side]")).toEqual(true);
    expect(html.includes("g-in:$in|[in_oklch_longer_hue]")).toEqual(true);
    expect(html.includes("bg-g:linear border-g:linear mask-g-linear")).toEqual(true);
    expect(html.includes("including the from keyword")).toEqual(true);
    expect(html.includes("at and in belong to separate components")).toEqual(true);
    expect(html.includes('data-token="g-5-color:teal-500"')).toEqual(true);
    expect(html.includes('data-token="g-5-position:50%"')).toEqual(true);
    expect(html.includes('data-token="g-5:none"')).toEqual(true);
    expect(html.includes('data-token="bg-g:linear"')).toEqual(false);
    expect(html.includes('data-token="border-g:linear"')).toEqual(false);
    expect(html.includes('data-token="bg-g-to:right"')).toEqual(false);
    expect(html.includes('data-token="border-g-to:right"')).toEqual(false);
    expect(html.includes("bg-g:linear border-g:linear")).toEqual(true);
    expect(html.includes("bg-g:linear border-g:linear g-1:none g-3-color:cyan-400 g-3-position:30% g-6-color:amber-400 g-6-position:60% g-9:none")).toEqual(true);
  });

  it("renders the background-gradient page with canonical examples and token reference groups", () => {
    const html = renderToStaticMarkup(<BackgroundGradientDemo />);

    expect(countOccurrences(html, 'data-background-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">background-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="bg-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="basic-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="repeating-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-group="bg-component-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-linear-to"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-linear-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-radial-shape-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-radial-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-conic-pivot"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-conic-start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-color-interpolation"')).toEqual(true);
    expect(html.includes('data-reference-group="bg-indexed-stop-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-stop-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-linear-radial-stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-conic-stop-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="bg-stop-disable"')).toEqual(true);
    expect(html.includes('data-token="bg-g:linear"')).toEqual(true);
    expect(html.includes('data-token="bg-gradient:linear"')).toEqual(false);
    expect(html.includes('data-token="g-to:right"')).toEqual(true);
    expect(html.includes('data-token="g-angle:45deg"')).toEqual(true);
    expect(html.includes('data-token="g-5-color:teal-500"')).toEqual(true);
    expect(html.includes('data-token="g-5-position:50%"')).toEqual(true);
    expect(html.includes('data-token="g-5-offset:50%"')).toEqual(false);
    expect(countOccurrences(html, 'data-token="bg-g-to:right"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-g-angle:45deg"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-g-pivot:top-right"')).toEqual(1);
    expect(countOccurrences(html, 'data-token="bg-g-5-color:teal-500"')).toEqual(1);
    expect(html.includes('data-token="g-5:none"')).toEqual(true);
    expect(countOccurrences(html, 'data-token="bg-g-5:none"')).toEqual(1);
    expect(html.includes('data-token="bg-linear"')).toEqual(false);
    expect(html.includes('aria-label="bg-from:')).toEqual(false);
    expect(html.includes("bg-g:linear g-to:right g-1-color:teal-500 g-9-color:pink-500")).toEqual(true);
    expect(html.includes("bg-g:conic g-from:0deg bg-g-from:45deg g-pivot:center bg-g-pivot:top-right")).toEqual(true);
    expect(html.includes("bg-g:radial g-shape:ellipse bg-g-shape:circle g-at:center bg-g-at:top-right")).toEqual(true);
    expect(html.includes("bg-g:linear g-angle:0deg bg-g-angle:45deg g-in:oklab bg-g-in:oklch-longer")).toEqual(true);
    expect(html.includes("g-5-position:50% bg-g-5-position:100%")).toEqual(true);
    expect(html.includes("g-5-angle:0deg bg-g-5-angle:180deg")).toEqual(true);
    expect(html.includes("bg-g:linear g-1-color:teal-500 g-5-color:amber-400 g-5-position:50% bg-g-5:none g-9-color:pink-600")).toEqual(true);
  });

  it("gives the transparent repeating radial example a contrasting base color", () => {
    const html = renderToStaticMarkup(<BackgroundGradientDemo />);

    expect(html.includes("bg-g:repeating-radial bg-color:slate-950 g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:transparent g-9-position:52%")).toEqual(true);
  });

  it("renders the border-gradient page with scoped overrides and slice-aware examples", () => {
    const html = renderToStaticMarkup(<BorderGradientDemo />);

    expect(countOccurrences(html, 'data-border-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">border-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="border-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-group="border-component-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-linear-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-conic-start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-conic-pivot"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-radial-shape-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-color-interpolation"')).toEqual(true);
    expect(html.includes('data-reference-group="border-indexed-stop-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-linear-radial-stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="border-conic-stop-angle"')).toEqual(true);
    expect(html.includes('data-token="border-g:conic"')).toEqual(true);
    expect(html.includes('data-token="border-gradient:conic"')).toEqual(false);
    expect(html.includes('data-token="g-to:right"')).toEqual(false);
    expect(html.includes('data-token="g-5-color:teal-500"')).toEqual(false);
    expect(html.includes('data-token="g-5-position:50%"')).toEqual(false);
    expect(html.includes('data-token="g-5-offset:50%"')).toEqual(false);
    expect(html.includes('data-token="g-5:none"')).toEqual(false);
    expect(html.includes('data-token="border-g-to:right"')).toEqual(true);
    expect(html.includes('data-token="border-g-angle:45deg"')).toEqual(true);
    expect(html.includes('data-token="border-g-pivot:top-right"')).toEqual(true);
    expect(html.includes("border-width:6 border-style:solid")).toEqual(true);
    expect(html.includes("border-g:conic g-from:0deg border-g-from:45deg g-pivot:center border-g-pivot:top-right")).toEqual(true);
    expect(html.includes("border-g:radial g-shape:ellipse border-g-shape:circle g-at:center border-g-at:top-right")).toEqual(true);
    expect(html.includes("border-g:linear g-angle:0deg border-g-angle:45deg g-in:oklab border-g-in:oklch-longer")).toEqual(true);
    expect(html.includes('data-token="border-linear"')).toEqual(false);
    expect(html.includes('aria-label="border-from:')).toEqual(false);
  });

  it("renders the fixed-family mask-gradient page after border-gradient", () => {
    const html = renderToStaticMarkup(<MaskGradientDemo />);

    expect(countOccurrences(html, 'data-mask-gradient-example-row=""')).toEqual(8);
    expect(html.includes(">mask-gradient</h2>")).toEqual(true);
    expect(html.includes('data-reference-group="mask-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="single-layer-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="fixed-family-gradient-types"')).toEqual(true);
    expect(html.includes('data-reference-group="mask-component-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-linear-to"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-linear-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-radial-shape-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-radial-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-conic-pivot"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-conic-start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-color-interpolation"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-linear-family-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-radial-family-components"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-conic-family-components"')).toEqual(true);
    expect(html.includes('data-reference-group="mask-indexed-stop-overrides"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-stop-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-linear-radial-stop-position"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-conic-stop-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-stop-disable"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-linear-family-stops"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-radial-family-stops"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="mask-conic-family-stops"')).toEqual(true);
    expect(html.includes('data-token="mask-g-linear"')).toEqual(true);
    expect(html.includes('data-token="mask-g-radial"')).toEqual(true);
    expect(html.includes('data-token="mask-g-conic"')).toEqual(true);
    expect(html.includes('data-token="mask-g:linear"')).toEqual(true);
    expect(html.includes('data-token="mask-g:radial"')).toEqual(true);
    expect(html.includes('data-token="mask-g:conic"')).toEqual(true);
    expect(html.includes("Selects the single generated mask gradient type linear.")).toEqual(true);
    expect(html.includes("Activates the generated mask gradient family linear.")).toEqual(true);
    expect(html.includes('data-token="mask-g-to:right"')).toEqual(true);
    expect(html.includes('data-token="mask-g-angle:45deg"')).toEqual(true);
    expect(html.includes('data-token="mask-g-pivot:top-right"')).toEqual(true);
    expect(html.includes('data-token="mask-g-5:none"')).toEqual(true);
    expect(html.includes("mask-g-linear mask-g-radial mask-g-conic")).toEqual(true);
    expect(html.includes("mask-g-linear mask-g-radial mask-g-linear-to:right")).toEqual(true);
    expect(html.includes("mask-g-linear-angle:45deg")).toEqual(true);
    expect(html.includes("mask-g-radial-at:center")).toEqual(true);
    expect(html.includes("mask-g-conic-pivot:center")).toEqual(true);
    expect(html.includes("mask-g-radial-shape:$shape|[circle_farthest-side]")).toEqual(true);
    expect(html.includes("mask-g-radial g-shape:ellipse mask-g-shape:[circle_farthest-side] g-at:center mask-g-at:top-right")).toEqual(true);
    expect(html.includes("mask-g-radial-at:$at|[at_top_right]")).toEqual(true);
    expect(html.includes("mask-g-conic-pivot:$pivot|[at_top_right]")).toEqual(true);
    expect(html.includes("mask-g-linear g-in:oklab mask-g-in:oklch-longer g-1-color:transparent mask-g-1-color:black g-9-color:black mask-g-9-color:transparent")).toEqual(true);
    expect(html.includes("[circle_closest-side] g-at:center mask-g-radial-at:$at|[at_top_right]")).toEqual(false);
    expect(html.includes("mask-g-shape:[circle_closest-side] g-at:center mask-g-at:top-right")).toEqual(false);
    expect(html.includes("[at_top-right]")).toEqual(false);
    expect(html.includes("mask-g-linear-5-position:50%")).toEqual(true);
    expect(html.includes("mask-g-conic-5-angle:180deg")).toEqual(true);
    expect(html.includes("Single family activators")).toEqual(true);
    expect(html.includes("Single-layer type selectors")).toEqual(true);
    expect(html.includes("Family combinations")).toEqual(true);
    expect(html.includes("Shared g-* fallback")).toEqual(true);
    expect(html.includes("Mask-surface overrides")).toEqual(true);
    expect(html.includes("Family component overrides")).toEqual(true);
    expect(html.includes("Family stop overrides")).toEqual(true);
    expect(html.includes("Activation and source boundaries")).toEqual(true);
    expect(html.includes("mask-g-radial mask-g-conic")).toEqual(true);
    expect(html.includes("g-to:$to|[to_right]")).toEqual(true);
    expect(html.includes("mask-g-angle:$angle|45deg")).toEqual(true);
    expect(html.includes("mask-g-linear-3-color:black")).toEqual(true);
    expect(html.includes("mask-g-linear-2-position:12.5%")).toEqual(true);
    expect(html.includes("mask-g-linear-9-position:100%")).toEqual(true);
    expect(html.includes("mask-g-radial-6-position:60%")).toEqual(true);
    expect(html.includes("mask-g-conic-2-angle:45deg")).toEqual(true);
    expect(html.includes("mask-g-conic-7-angle:270deg")).toEqual(true);
    expect(html.includes("mask-g-conic-8-angle:315deg")).toEqual(true);
    expect(html.includes("mask-image:[radial-gradient(circle,black,transparent)]")).toEqual(true);
    expect(html.includes('data-token="mask-g:repeating-linear"')).toEqual(false);
    expect(html.includes("mask-g-linear-0-color:")).toEqual(false);
  });

  it("uses opaque contrasting stops for the border repeating radial example", () => {
    const html = renderToStaticMarkup(<BorderGradientDemo />);

    expect(html.includes("border-g:repeating-radial g-shape:[circle_closest-side] g-at:[50%_75%] g-1-color:white g-9-color:slate-950 g-9-position:52%")).toEqual(true);
  });
});
