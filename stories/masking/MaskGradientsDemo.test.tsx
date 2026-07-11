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
  it("publishes indexed explicit fields for linear masks", () => {
    const html = renderToStaticMarkup(<MaskLinearDemo />);

    expect(html.includes("mask-linear-0-color:black")).toEqual(true);
    expect(html.includes("mask-linear-1-position:50%")).toEqual(true);
    expect(html.includes("mask-linear-2-position:70%")).toEqual(true);
    expect(html.includes("mask-linear-from:")).toEqual(false);
    expect(html.includes("mask-linear-via:")).toEqual(false);
    expect(html.includes("mask-linear-to:")).toEqual(false);
    expect(html.includes("mask-linear:0")).toEqual(false);
    expect(html.includes("mask-linear:90")).toEqual(false);
    expect(html.includes("mask-linear:[0.5turn]")).toEqual(false);
  });

  it("publishes indexed explicit fields for radial masks", () => {
    const html = renderToStaticMarkup(<MaskRadialDemo />);

    expect(html.includes("mask-radial-0-color:black")).toEqual(true);
    expect(html.includes("mask-radial-1-color:$mid|black")).toEqual(true);
    expect(html.includes("mask-radial-2-color:transparent")).toEqual(true);
    expect(html.includes("mask-radial-from:")).toEqual(false);
    expect(html.includes("mask-radial-via:")).toEqual(false);
    expect(html.includes("mask-radial-to:")).toEqual(false);
    expect(html.includes("mask-radial:circle")).toEqual(false);
    expect(html.includes("mask-radial:closest-side")).toEqual(false);
    expect(html.includes("mask-radial:[120px]")).toEqual(false);
  });

  it("uses angle fields for conic stop locations", () => {
    const html = renderToStaticMarkup(<MaskConicDemo />);

    expect(html.includes("mask-conic-0-color:black")).toEqual(true);
    expect(html.includes("mask-conic-1-angle:60%")).toEqual(true);
    expect(html.includes("mask-conic-2-angle:75%")).toEqual(true);
    expect(html.includes("mask-conic-0-position:")).toEqual(false);
    expect(html.includes("mask-conic-from:")).toEqual(false);
    expect(html.includes("mask-conic-via:")).toEqual(false);
    expect(html.includes("mask-conic-to:")).toEqual(false);
    expect(html.includes("mask-conic:90")).toEqual(false);
    expect(html.includes("mask-conic:[0.25turn]")).toEqual(false);
  });

  it("publishes binary indexed edge stops", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);

    expect(html.includes("mask-t-0-color:black")).toEqual(true);
    expect(html.includes("mask-x-1-position:80%")).toEqual(true);
    expect(html.includes("mask-y-1-color:black")).toEqual(true);
    expect(html.includes("mask-t-from:")).toEqual(false);
    expect(html.includes("mask-x-to:")).toEqual(false);
  });
});

describe("Mask feature teaching structure", () => {
  it("explains linear activation, fixed indexes, fields, and semantic reference groups", () => {
    const html = renderToStaticMarkup(<MaskLinearDemo />);
    const middlePositionReference = fragmentBetween(html, 'data-reference-subgroup="stop-1-position"', 'data-reference-subgroup="stop-2-position"');

    expect(html.includes("Endpoint fade · 0 → 2")).toEqual(true);
    expect(html.includes("Stop fields activate the linear layer")).toEqual(true);
    expect(html.includes('data-reference-group="layer-setup"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-colors"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-positions"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-1-position"')).toEqual(true);
    expect(middlePositionReference.includes('data-token="mask-linear-1-position:50%"')).toEqual(true);
    expect(middlePositionReference.includes('data-token="mask-linear-0-position:50%"')).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("distinguishes radial geometry, center placement, and ring stops", () => {
    const html = renderToStaticMarkup(<MaskRadialDemo />);
    const centerReference = fragmentBetween(html, 'data-reference-subgroup="center-placement"', 'data-reference-group="stop-colors"');
    const ringColorReference = fragmentBetween(html, 'data-reference-subgroup="stop-1-color"', 'data-reference-subgroup="stop-2-color"');
    const ringPositionReference = fragmentBetween(html, 'data-reference-subgroup="stop-1-position"', 'data-reference-subgroup="stop-2-position"');

    expect(html.includes("ellipse + farthest-corner + center")).toEqual(true);
    expect(html.includes("Middle ring · 1")).toEqual(true);
    expect(html.includes('data-reference-subgroup="center-placement"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-1-color"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-1-position"')).toEqual(true);
    expect(centerReference.includes('data-token="mask-radial-at:top-left"')).toEqual(true);
    expect(ringColorReference.includes('data-token="mask-radial-1-color:black"')).toEqual(true);
    expect(ringPositionReference.includes('data-token="mask-radial-1-position:50%"')).toEqual(true);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("separates the conic pivot from color-stop angles", () => {
    const html = renderToStaticMarkup(<MaskConicDemo />);
    const pivotReference = fragmentBetween(html, 'data-reference-subgroup="pivot-placement"', 'data-reference-group="stop-colors"');
    const finalAngleReference = fragmentBetween(html, 'data-reference-subgroup="stop-2-angle"', "</fieldset>");

    expect(html.includes("mask-conic-at:* moves the pivot")).toEqual(true);
    expect(html.includes("mask-conic-N-angle:* locates a color stop")).toEqual(true);
    expect(html.includes('data-reference-subgroup="pivot-placement"')).toEqual(true);
    expect(html.includes('data-reference-group="stop-angles"')).toEqual(true);
    expect(html.includes('data-reference-subgroup="stop-2-angle"')).toEqual(true);
    expect(pivotReference.includes('data-token="mask-conic-at:top-left"')).toEqual(true);
    expect(finalAngleReference.includes('data-token="mask-conic-2-angle:360deg"')).toEqual(true);
    expect(finalAngleReference.includes('data-token="mask-conic-1-angle:50%"')).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("explains edge directions, binary stops, and mirrored axis recipes", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);
    const axisCoreRow = fragmentBetween(html, "Axis pair · x / y", "Fade range · 0 / 1 positions");
    const axisColorReference = fragmentBetween(html, 'data-reference-subgroup="axis-edge-colors"', 'data-reference-subgroup="axis-edge-positions"');

    expect(html.includes("mask-edges is the Storybook family name, not a utility token")).toEqual(true);
    expect(html.includes("0 is the first/from slot and 1 is the last/to slot")).toEqual(true);
    expect(html.includes("Axis pair · x / y")).toEqual(true);
    expect(html.includes('data-reference-group="single-edge-stops"')).toEqual(true);
    expect(html.includes('data-reference-group="axis-edge-stops"')).toEqual(true);
    expect(axisCoreRow.includes("mask-x-0-color:black mask-x-1-color:transparent")).toEqual(true);
    expect(axisCoreRow.includes("mask-x-0-color:transparent mask-x-1-color:black")).toEqual(false);
    expect(axisColorReference.includes('data-token="mask-x-0-color:black"')).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-b-0-color:black"')).toEqual(false);
    expect(html.includes("0 interior / 1 edge")).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });
});
