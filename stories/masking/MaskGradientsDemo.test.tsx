import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskEdgesDemo } from "./MaskGradientsDemo";

function fragmentBetween(html: string, startMarker: string, endMarker: string) {
  const start = html.indexOf(startMarker);
  if (start === -1) return "";
  const end = html.indexOf(endMarker, start + startMarker.length);
  return html.slice(start, end === -1 ? html.length : end);
}

describe("Mask edge demo", () => {
  it("publishes binary indexed edge stops", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);
    expect(html.includes("mask-t-1-color:black")).toEqual(true);
    expect(html.includes("mask-x-9-position:80%")).toEqual(true);
    expect(html.includes("mask-y-9-color:black")).toEqual(true);
    expect(html.includes("mask-t-0-color:")).toEqual(false);
    expect(html.includes("mask-t-from:")).toEqual(false);
    expect(html.includes("mask-x-to:")).toEqual(false);
  });

  it("explains edge directions, binary stops, and mirrored axis recipes", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);
    const axisCoreRow = fragmentBetween(html, "Axis pair · x / y", "Fade range · 1 / 9 positions");
    const axisColorReference = fragmentBetween(html, 'data-reference-subgroup="axis-edge-colors"', 'data-reference-subgroup="axis-edge-positions"');
    expect(html.includes("mask-edges is the Storybook family name, not a utility token")).toEqual(true);
    expect(html.includes("1 is the first/from slot and 9 is the last/to slot")).toEqual(true);
    expect(html.includes("fixed left → right → bottom → top order")).toEqual(true);
    expect(html.includes('data-reference-group="single-edge-stops"')).toEqual(true);
    expect(html.includes('data-reference-group="axis-edge-stops"')).toEqual(true);
    expect(axisCoreRow.includes("mask-x-1-color:black mask-x-9-color:transparent")).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-x-1-color:black"')).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-b-1-color:black"')).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });
});
