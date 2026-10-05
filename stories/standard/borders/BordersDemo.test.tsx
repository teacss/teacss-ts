import { describe, expect, it } from "bun:test";
import { DemoAuditModeProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import {
  BorderColorDemo,
  BorderDemo,
  BorderImageOutsetDemo,
  BorderImageRepeatDemo,
  BorderImageSliceDemo,
  BorderImageSourceDemo,
  BorderImageWidthDemo,
  BorderRadiusDemo,
  BorderStyleDemo,
  BorderWidthDemo,
  CornerDemo,
  CornerShapeDemo,
  OutlineColorDemo,
  OutlineDemo,
  OutlineOffsetDemo,
  OutlineStyleDemo,
  OutlineWidthDemo,
} from "./BordersDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("border story presentation", () => {
  it("organizes radius examples by physical and logical ownership", () => {
    const html = renderDemo(BorderRadiusDemo);

    expect(countOccurrences(html, 'data-borderradius-example-row=""')).toEqual(6);
    expect(html.includes(">All corners</h3>")).toEqual(true);
    expect(html.includes(">Physical side shorthands</h3>")).toEqual(true);
    expect(html.includes(">Logical side shorthands</h3>")).toEqual(true);
    expect(html.includes(">Physical corners</h3>")).toEqual(true);
    expect(html.includes(">Logical corners</h3>")).toEqual(true);
    expect(html.includes("rd:[10px_20px/16px_32px]")).toEqual(true);
    expect(html.includes("rd-tl:[10px_20px/30px_40px]")).toEqual(false);
    expect(html.includes("rounded:")).toEqual(false);
  });

  it("uses stable border-image fixtures with inline styles only for dynamic assets", () => {
    const sourceHtml = renderDemo(BorderImageSourceDemo);
    const sliceHtml = renderDemo(BorderImageSliceDemo);
    const widthHtml = renderDemo(BorderImageWidthDemo);
    const outsetHtml = renderDemo(BorderImageOutsetDemo);
    const repeatHtml = renderDemo(BorderImageRepeatDemo);

    expect(countOccurrences(sourceHtml, 'data-border-image-source-box=""')).toEqual(2);
    expect(countOccurrences(sliceHtml, 'data-border-image-slice-box=""')).toEqual(2);
    expect(countOccurrences(widthHtml, 'data-border-image-width-box=""')).toEqual(2);
    expect(countOccurrences(outsetHtml, 'data-border-image-outset-box=""')).toEqual(2);
    expect(countOccurrences(repeatHtml, 'data-border-image-repeat-fixture="discrete-nine-slice"')).toEqual(4);
    expect(repeatHtml.includes("data:image/svg+xml")).toEqual(true);
    expect(repeatHtml.includes("repeating-linear-gradient")).toEqual(false);
    expect(repeatHtml.includes("border-image-repeat:stretch")).toEqual(true);
    expect(repeatHtml.includes("border-image-repeat:space")).toEqual(true);
    expect(countOccurrences(sliceHtml, 'data-dynamic-asset-style=""')).toEqual(2);
    expect(`${sourceHtml}${widthHtml}${outsetHtml}`.includes(" style=")).toEqual(false);
    expect(`${sourceHtml}${sliceHtml}${widthHtml}${outsetHtml}`.includes("data-dynamic-geometry-style")).toEqual(false);
  });

  it("keeps border shorthands and longhands visible with explicit composition", () => {
    const borderHtml = renderDemo(BorderDemo);
    const widthHtml = renderDemo(BorderWidthDemo);
    const styleHtml = renderDemo(BorderStyleDemo);
    const colorHtml = renderDemo(BorderColorDemo);

    expect(countOccurrences(borderHtml, 'data-border-example-row=""')).toEqual(5);
    expect(borderHtml.includes("border-width:1 border-style:solid border-color:current")).toEqual(true);
    expect(borderHtml.includes("border:[2px_solid_currentColor]")).toEqual(true);
    expect(widthHtml.includes("border-width:$lineWidth|3px border-style:solid border-color:neutral-500")).toEqual(true);
    expect(styleHtml.includes("border-width:1 border-style:$lineStyle|dotted border-color:primary-900")).toEqual(true);
    expect(colorHtml.includes("border-width:4 border-style:solid border-color:$line|#0f766e")).toEqual(true);
    expect(colorHtml.includes("border-color:blue-500/50")).toEqual(true);
    expect(colorHtml.includes("border-t-color:pink-500")).toEqual(true);
    expect(colorHtml.includes("border-inline-color:teal-500")).toEqual(true);
  });

  it("shows canonical directional color forms without repeating the palette", () => {
    const html = renderStoryNode(
      <DemoAuditModeProvider mode="force-token-reference">
        <BorderColorDemo />
      </DemoAuditModeProvider>,
    );

    expect(html.includes('data-token="border-t-color:red-500"')).toEqual(true);
    expect(html.includes('data-token="border-t-color:red-500/50"')).toEqual(true);
    expect(html.includes('data-token="border-t-color:gray-100"')).toEqual(false);
  });

  it("keeps corner shorthand ownership explicit", () => {
    const cornerHtml = renderDemo(CornerDemo);
    const shapeHtml = renderDemo(CornerShapeDemo);

    expect(countOccurrences(cornerHtml, 'data-corner-example-row=""')).toEqual(6);
    expect(countOccurrences(shapeHtml, 'data-cornershape-example-row=""')).toEqual(6);
    expect(cornerHtml.includes("corner:[14px_bevel]")).toEqual(true);
    expect(cornerHtml.includes("rd:$cornerRadius corner:$corner")).toEqual(true);
    expect(shapeHtml.includes("corner-shape:[round_scoop_bevel_notch]")).toEqual(true);
  });
});

describe("outline story presentation", () => {
  it("keeps shorthand and longhand examples visible", () => {
    const outlineHtml = renderDemo(OutlineDemo);
    const widthHtml = renderDemo(OutlineWidthDemo);
    const styleHtml = renderDemo(OutlineStyleDemo);
    const colorHtml = renderDemo(OutlineColorDemo);
    const offsetHtml = renderDemo(OutlineOffsetDemo);

    expect(countOccurrences(outlineHtml, 'data-outline-example-row=""')).toEqual(4);
    expect(outlineHtml.includes("outline:[2px_solid_currentColor]")).toEqual(true);
    expect(widthHtml.includes("outline-style:solid outline-width:$outlineWidth|3px")).toEqual(true);
    expect(styleHtml.includes("outline-style:$lineStyle|dotted outline-color:neutral-900")).toEqual(true);
    expect(colorHtml.includes("outline-color:$ring|#0f766e")).toEqual(true);
    expect(offsetHtml.includes("outline-offset:$offset|6px")).toEqual(true);
  });
});
