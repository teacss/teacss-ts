import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MaskConicDemo, MaskEdgesDemo, MaskLinearDemo, MaskRadialDemo } from "./MaskGradientsDemo";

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
