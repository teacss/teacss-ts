import { describe, expect, it } from "bun:test";
import { renderDemo } from "../_shared/renderDemo.testUtils";
import { MaskEdgesDemo } from "./MaskEdgesDemo";

function fragmentBetween(html: string, startMarker: string, endMarker: string) {
  const start = html.indexOf(startMarker);
  if (start === -1) return "";
  const end = html.indexOf(endMarker, start + startMarker.length);
  return html.slice(start, end === -1 ? html.length : end);
}

describe("Mask edge demo", () => {
  it("publishes binary indexed edge stops", () => {
    const html = renderDemo(MaskEdgesDemo);

    expect(html.includes("mask-t-1-color:black")).toEqual(true);
    expect(html.includes("mask-x-9-position:80%")).toEqual(true);
    expect(html.includes("mask-t-0-color:")).toEqual(false);
    expect(html.includes("mask-t-from:")).toEqual(false);
    expect(html.includes("mask-x-to:")).toEqual(false);
  });

  it("explains edge directions and mirrored axis patterns", () => {
    const html = renderDemo(MaskEdgesDemo);
    const axisCoreRow = fragmentBetween(html, "Mirror one field · x / y", "Move the fade band · 1 / 9");

    expect(html.includes("mask-edges is the Storybook family name, not a utility token")).toEqual(true);
    expect(html.includes("1 is the first/from slot and 9 is the last/to slot")).toEqual(true);
    expect(html.includes("fixed left → right → bottom → top order")).toEqual(true);
    expect(html.includes("Unmasked reference")).toEqual(true);
    expect(html.includes("Bottom edge fades")).toEqual(true);
    expect(html.includes('data-mask-preview="surface"')).toEqual(true);
    expect(axisCoreRow.includes("mask-x-1-position:65%")).toEqual(true);
    expect(axisCoreRow.includes("mask-x-9-position:100%")).toEqual(true);
  });
});
