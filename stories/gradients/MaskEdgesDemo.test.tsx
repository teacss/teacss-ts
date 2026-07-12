import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskEdgesDemo } from "./MaskEdgesDemo";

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
    const axisCoreRow = fragmentBetween(html, "Mirror one field · x / y", "Move the fade band · 1 / 9");
    const axisColorReference = fragmentBetween(html, 'data-reference-subgroup="axis-edge-colors"', 'data-reference-subgroup="axis-edge-positions"');
    expect(html.includes("mask-edges is the Storybook family name, not a utility token")).toEqual(true);
    expect(html.includes("1 is the first/from slot and 9 is the last/to slot")).toEqual(true);
    expect(html.includes("fixed left → right → bottom → top order")).toEqual(true);
    expect(html.includes("Unmasked reference")).toEqual(true);
    expect(html.includes("Bottom edge fades")).toEqual(true);
    expect(html.includes('data-mask-preview="surface"')).toEqual(true);
    expect(html.includes('data-reference-group="single-edge-stops"')).toEqual(true);
    expect(html.includes('data-reference-group="axis-edge-stops"')).toEqual(true);
    expect(axisCoreRow.includes("mask-x-1-position:65%")).toEqual(true);
    expect(axisCoreRow.includes("mask-x-9-position:100%")).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-x-1-color:black"')).toEqual(true);
    expect(axisColorReference.includes('data-token="mask-b-1-color:black"')).toEqual(false);
    expect(html.includes('data-reference-group="other-supported-forms"')).toEqual(false);
  });

  it("maps the token anatomy and representative value forms", () => {
    const html = renderToStaticMarkup(<MaskEdgesDemo />);
    expect(html.includes('data-mask-edge-anatomy=""')).toEqual(true);
    expect(html.includes("Direction map")).toEqual(true);
    expect(html.includes("t top · r right · b bottom · l left · x left + right · y top + bottom")).toEqual(true);
    expect(html.includes("1 interior/first · 9 named edge/last")).toEqual(true);
    expect(html.includes('data-reference-group="supported-value-forms"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-color:red-500"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-color:red-500/50"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-color:$edge"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-position:4"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-position:[2rem]"')).toEqual(true);
    expect(html.includes('data-token="mask-t-1-position:$fade|80%"')).toEqual(true);
  });
});
