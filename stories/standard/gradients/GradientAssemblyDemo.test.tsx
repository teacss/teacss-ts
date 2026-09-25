import { describe, expect, it } from "bun:test";
import { DemoAuditModeProvider } from "@teacss/storybooks/standard/DemoCanvas";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import { BackgroundGradientDemo, BorderGradientDemo, CommonGradientDemo, MaskGradientDemo } from "./GradientAssemblyDemo";

function countOccurrences(source: string, needle: string) {
  return source.split(needle).length - 1;
}

describe("Gradient assembly demos", () => {
  it("renders shared gradient components and indexed stops in their own page", () => {
    const html = renderDemo(CommonGradientDemo);

    expect(countOccurrences(html, 'data-common-gradient-example-row=""')).toEqual(2);
    expect(html.includes(">common-gradient</h1>")).toEqual(true);
    expect(html.includes("g-1 ... g-9 shared stops")).toEqual(true);
    expect(html.includes("g-0 ... g-9 shared stops")).toEqual(false);
    expect(html.includes("bg-g:linear border-g:linear mask-g-linear:on")).toEqual(true);
    expect(html.includes("bg-g:linear border-g:linear g-1:none g-3-color:cyan-400")).toEqual(true);
  });

  it("renders canonical background-gradient examples", () => {
    const html = renderDemo(BackgroundGradientDemo);

    expect(countOccurrences(html, 'data-background-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">background-gradient</h1>")).toEqual(true);
    expect(html.includes("bg-g:linear g-to:right g-1-color:teal-500 g-9-color:pink-500")).toEqual(true);
    expect(html.includes("bg-g:conic g-from:0deg bg-g-from:45deg")).toEqual(true);
    expect(html.includes("bg-g:repeating-radial bg-color:slate-950")).toEqual(true);
  });

  it("renders slice-aware border-gradient examples", () => {
    const html = renderDemo(BorderGradientDemo);

    expect(countOccurrences(html, 'data-border-gradient-example-row=""')).toEqual(3);
    expect(html.includes(">border-gradient</h1>")).toEqual(true);
    expect(html.includes("border-width:6 border-style:solid")).toEqual(true);
    expect(html.includes("border-g:conic g-from:0deg border-g-from:45deg")).toEqual(true);
    expect(html.includes("border-g:repeating-radial")).toEqual(true);
  });

  it("renders fixed-family mask-gradient examples after border-gradient", () => {
    const html = renderDemo(MaskGradientDemo);

    expect(countOccurrences(html, 'data-mask-gradient-example-row=""')).toEqual(8);
    expect(html.includes(">mask-gradient</h1>")).toEqual(true);
    expect(html.includes("mask-g-linear:on mask-g-radial:on mask-g-conic:on")).toEqual(true);
    expect(html.includes("mask-g-linear-angle:45deg")).toEqual(true);
    expect(html.includes("mask-g-radial-at:center")).toEqual(true);
    expect(html.includes("mask-g-conic-pivot:center")).toEqual(true);
    expect(html.includes("mask-image:[radial-gradient(circle,black,transparent)]")).toEqual(true);
    expect(html.includes("mask-g-linear-0-color:")).toEqual(false);
  });

  it("keeps shared gradient values in every consuming property reference", () => {
    const borderHtml = renderStoryNode(
      <DemoAuditModeProvider mode="force-token-reference">
        <BorderGradientDemo />
      </DemoAuditModeProvider>,
    );
    const maskHtml = renderStoryNode(
      <DemoAuditModeProvider mode="force-token-reference">
        <MaskGradientDemo />
      </DemoAuditModeProvider>,
    );

    expect(borderHtml.includes('data-token="g-to:top"')).toEqual(true);
    expect(borderHtml.includes('data-token="g-1-position:0%"')).toEqual(true);
    expect(maskHtml.includes('data-token="g-to:top"')).toEqual(true);
    expect(maskHtml.includes('data-token="g-1-position:0%"')).toEqual(true);
  });

  it("publishes all three additive mask activators in the token reference", () => {
    const html = renderStoryNode(
      <DemoAuditModeProvider mode="force-token-reference">
        <MaskGradientDemo />
      </DemoAuditModeProvider>,
    );
    for (const family of ["linear", "radial", "conic"]) expect(html).toContain(`data-token="mask-g-${family}:on"`);
  });
});
