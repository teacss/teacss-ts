import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";

function fragmentBetween(html: string, startMarker: string, endMarker: string) {
  const start = html.indexOf(startMarker);
  if (start === -1) return "";
  const end = html.indexOf(endMarker, start + startMarker.length);
  return html.slice(start, end === -1 ? html.length : end);
}

describe("Mask gradient demos", () => {
  it("publishes linear setup, complete slot arguments, and indexed fields", () => {
    const html = renderToStaticMarkup(<MaskLinearDemo />);

    expect(html.includes("mask-linear-to:right")).toEqual(true);
    expect(html.includes("mask-linear-to:45deg")).toEqual(true);
    expect(html.includes("mask-linear:[70deg,transparent_10%,black,transparent_80%]")).toEqual(true);
    expect(html.includes("mask-linear-1-color:black")).toEqual(true);
    expect(html.includes("mask-linear-5-position:50%")).toEqual(true);
    expect(html.includes("mask-linear-9-position:70%")).toEqual(true);
    expect(html.includes("mask-linear-0-color:")).toEqual(false);
    expect(html.includes("mask-linear-2-position:")).toEqual(false);
    expect(html.includes("mask-linear-from:")).toEqual(false);
    expect(html.includes("mask-linear-via:")).toEqual(false);
    expect(html.includes("mask-linear:45deg")).toEqual(false);
    expect(html.includes("mask-linear:[0.5turn]")).toEqual(false);
  });

  it("publishes radial shape setup, complete slot arguments, and indexed fields", () => {
    const html = renderToStaticMarkup(<MaskRadialDemo />);

    expect(html.includes("mask-radial-shape:circle")).toEqual(true);
    expect(html.includes("mask-radial-shape:[ellipse_140px_60px]")).toEqual(true);
    expect(html.includes("mask-radial:[circle_at_35%_50%,black_0%,transparent_75%]")).toEqual(true);
    expect(html.includes("mask-radial-1-color:black")).toEqual(true);
    expect(html.includes("mask-radial-5-color:$mid|black")).toEqual(true);
    expect(html.includes("mask-radial-9-color:transparent")).toEqual(true);
    expect(html.includes("mask-radial-0-color:")).toEqual(false);
    expect(html.includes("mask-radial-2-color:")).toEqual(false);
    expect(html.includes("mask-radial-from:")).toEqual(false);
    expect(html.includes("mask-radial-via:")).toEqual(false);
    expect(html.includes("mask-radial-to:")).toEqual(false);
    expect(html.includes("mask-radial:circle")).toEqual(false);
    expect(html.includes("mask-radial:closest-side")).toEqual(false);
    expect(html.includes("mask-radial:[120px]")).toEqual(false);
  });

  it("publishes conic start setup, complete slot arguments, and indexed angle fields", () => {
    const html = renderToStaticMarkup(<MaskConicDemo />);

    expect(html.includes("mask-conic-from:45deg")).toEqual(true);
    expect(html.includes("mask-conic-from:[0.25turn]")).toEqual(true);
    expect(html.includes("mask-conic:[from_45deg_at_center,black_0deg,transparent_300deg]")).toEqual(true);
    expect(html.includes("mask-conic-1-color:black")).toEqual(true);
    expect(html.includes("mask-conic-5-angle:60%")).toEqual(true);
    expect(html.includes("mask-conic-9-angle:75%")).toEqual(true);
    expect(html.includes("mask-conic-0-color:")).toEqual(false);
    expect(html.includes("mask-conic-2-angle:")).toEqual(false);
    expect(html.includes("mask-conic-1-position:")).toEqual(false);
    expect(html.includes("mask-conic-from:black")).toEqual(false);
    expect(html.includes("mask-conic-from:30%")).toEqual(false);
    expect(html.includes("mask-conic-via:")).toEqual(false);
    expect(html.includes("mask-conic-to:")).toEqual(false);
    expect(html.includes("mask-conic:45deg")).toEqual(false);
    expect(html.includes("mask-conic:[0.25turn]")).toEqual(false);
  });

  it("publishes binary indexed edge stops", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);

    expect(html.includes("mask-t-1-color:black")).toEqual(true);
    expect(html.includes("mask-x-9-position:80%")).toEqual(true);
    expect(html.includes("mask-y-9-color:black")).toEqual(true);
    expect(html.includes("mask-t-0-color:")).toEqual(false);
    expect(html.includes("mask-t-from:")).toEqual(false);
    expect(html.includes("mask-x-to:")).toEqual(false);
  });
});

describe("Mask feature teaching structure", () => {
  it("explains linear setup, complete arguments, fixed indexes, and typed composition", () => {
    const html = renderToStaticMarkup(<MaskLinearDemo />);
    const directionReference = fragmentBetween(html, 'data-reference-subgroup="direction-angle"', 'data-reference-subgroup="complete-slot-arguments"');
    const completeSlotReference = fragmentBetween(html, 'data-reference-subgroup="complete-slot-arguments"', 'data-reference-group="stop-colors"');
    const middlePositionReference = fragmentBetween(html, 'data-reference-subgroup="stop-5-position"', 'data-reference-subgroup="stop-9-position"');

    expect(html.includes("Direction or angle · mask-linear-to")).toEqual(true);
    expect(html.includes("Endpoint fade · 1 → 9")).toEqual(true);
    expect(html.includes("Stop fields activate the linear layer")).toEqual(true);
    expect(html.includes("Complete slot arguments · mask-linear:[…]")).toEqual(true);
    expect(html.includes("Three typed slots · fixed-order intersection")).toEqual(true);
    expect(html.includes('data-reference-group="layer-setup"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="direction-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="complete-slot-arguments"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-colors"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-positions"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-5-position"')).toEqual(true);
    expect(middlePositionReference.includes('data-token="mask-linear-5-position:50%"')).toEqual(true);
    expect(middlePositionReference.includes('data-token="mask-linear-1-position:50%"')).toEqual(false);
    expect(html.includes("1 first · mask-linear-1-color")).toEqual(true);
    expect(html.includes("5 optional middle · mask-linear-5-color")).toEqual(true);
    expect(html.includes("9 last · mask-linear-9-color")).toEqual(true);
    expect(directionReference.includes('data-token="mask-linear-to:right"')).toEqual(true);
    expect(completeSlotReference.includes('data-token="mask-linear:[70deg,transparent_10%,black,transparent_80%]"')).toEqual(true);
    expect(html.includes("mask-linear-to:right mask-radial-shape:circle mask-radial-at:center mask-conic-from:45deg mask-conic-at:center")).toEqual(true);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("distinguishes radial geometry, center placement, and ring stops", () => {
    const html = renderToStaticMarkup(<MaskRadialDemo />);
    const shapeReference = fragmentBetween(html, 'data-reference-subgroup="shape-size"', 'data-reference-subgroup="center-placement"');
    const centerReference = fragmentBetween(html, 'data-reference-subgroup="center-placement"', 'data-reference-group="stop-colors"');
    const completeSlotReference = fragmentBetween(html, 'data-reference-subgroup="complete-slot-arguments"', 'data-reference-group="stop-colors"');
    const ringColorReference = fragmentBetween(html, 'data-reference-subgroup="stop-5-color"', 'data-reference-subgroup="stop-9-color"');
    const ringPositionReference = fragmentBetween(html, 'data-reference-subgroup="stop-5-position"', 'data-reference-subgroup="stop-9-position"');

    expect(html.includes("ellipse farthest-corner at center")).toEqual(true);
    expect(html.includes("Shape and size · mask-radial-shape")).toEqual(true);
    expect(html.includes("Middle ring · 5")).toEqual(true);
    expect(html.includes('data-reference-subgroup="shape-size"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="center-placement"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="complete-slot-arguments"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-5-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-5-position"')).toEqual(true);
    expect(shapeReference.includes('data-token="mask-radial-shape:circle"')).toEqual(true);
    expect(centerReference.includes('data-token="mask-radial-at:top-left"')).toEqual(true);
    expect(completeSlotReference.includes('data-token="mask-radial:[circle_at_35%_50%,black_0%,transparent_75%]"')).toEqual(true);
    expect(ringColorReference.includes('data-token="mask-radial-5-color:black"')).toEqual(true);
    expect(ringPositionReference.includes('data-token="mask-radial-5-position:50%"')).toEqual(true);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("separates the conic pivot from color-stop angles", () => {
    const html = renderToStaticMarkup(<MaskConicDemo />);
    const startAngleReference = fragmentBetween(html, 'data-reference-subgroup="start-angle"', 'data-reference-subgroup="pivot-placement"');
    const pivotReference = fragmentBetween(html, 'data-reference-subgroup="pivot-placement"', 'data-reference-group="stop-colors"');
    const completeSlotReference = fragmentBetween(html, 'data-reference-subgroup="complete-slot-arguments"', 'data-reference-group="stop-colors"');
    const finalAngleReference = fragmentBetween(html, 'data-reference-subgroup="stop-9-angle"', "</fieldset>");

    expect(html.includes("Start angle · mask-conic-from")).toEqual(true);
    expect(html.includes("mask-conic-at:* moves the pivot")).toEqual(true);
    expect(html.includes("mask-conic-N-angle:* locates a color stop")).toEqual(true);
    expect(html.includes('data-reference-subgroup="start-angle"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="pivot-placement"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="complete-slot-arguments"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-angles"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-9-angle"')).toEqual(true);
    expect(startAngleReference.includes('data-token="mask-conic-from:45deg"')).toEqual(true);
    expect(pivotReference.includes('data-token="mask-conic-at:top-left"')).toEqual(true);
    expect(completeSlotReference.includes('data-token="mask-conic:[from_45deg_at_center,black_0deg,transparent_300deg]"')).toEqual(true);
    expect(finalAngleReference.includes('data-token="mask-conic-9-angle:360deg"')).toEqual(true);
    expect(finalAngleReference.includes('data-token="mask-conic-5-angle:50%"')).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("explains edge directions, binary stops, and mirrored axis recipes", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);
    const axisCoreRow = fragmentBetween(html, "Axis pair · x / y", "Fade range · 1 / 9 positions");
    const axisColorReference = fragmentBetween(html, 'data-reference-subgroup="axis-edge-colors"', 'data-reference-subgroup="axis-edge-positions"');

    expect(html.includes("mask-edges is the Storybook family name, not a utility token")).toEqual(true);
    expect(html.includes("1 is the first/from slot and 9 is the last/to slot")).toEqual(true);
    expect(html.includes("Axis pair · x / y")).toEqual(true);
    expect(html.includes('data-reference-group="single-edge-stops"')).toEqual(true);
    expect(html.includes('data-reference-group="axis-edge-stops"')).toEqual(true);
    expect(axisCoreRow.includes("mask-x-1-color:black mask-x-9-color:transparent")).toEqual(true);
    expect(axisCoreRow.includes("mask-x-1-color:transparent mask-x-9-color:black")).toEqual(false);
    expect(axisColorReference.includes('data-token="mask-x-1-color:black"')).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-b-1-color:black"')).toEqual(false);
    expect(html.includes("1 interior / 9 edge")).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });
});
