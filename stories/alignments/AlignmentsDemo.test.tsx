import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

describe("JustifyContentDemo", () => {
  it("organizes examples across packing, safe overflow, distribution, stretch, and globals", () => {
    const html = renderToStaticMarkup(<JustifyContentDemo />);

    expect(html.includes("Packing modes")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Distributed spacing")).toEqual(true);
    expect(html.includes("Grid track stretching")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("justify-content:normal")).toEqual(true);
    expect(html.includes("justify-content:start")).toEqual(true);
    expect(html.includes("justify-content:center")).toEqual(true);
    expect(html.includes("justify-content:center-safe")).toEqual(true);
    expect(html.includes("justify-content:end")).toEqual(true);
    expect(html.includes("justify-content:end-safe")).toEqual(true);
    expect(html.includes("justify-content:between")).toEqual(true);
    expect(html.includes("justify-content:around")).toEqual(true);
    expect(html.includes("justify-content:evenly")).toEqual(true);
    expect(html.includes("justify-content:stretch")).toEqual(true);
    expect(html.includes("justify-content:inherit")).toEqual(true);
    expect(html.includes("justify-content:initial")).toEqual(true);
    expect(html.includes("justify-content:revert")).toEqual(true);
    expect(html.includes("justify-content:revert-layer")).toEqual(true);
    expect(html.includes("justify-content:unset")).toEqual(true);
  });
});

describe("JustifyItemsDemo", () => {
  it("organizes examples across default stretching, item placement, safe overflow, and globals", () => {
    const html = renderToStaticMarkup(<JustifyItemsDemo />);

    expect(html.includes("Default and stretch")).toEqual(true);
    expect(html.includes("Inline item placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("justify-items:normal")).toEqual(true);
    expect(html.includes("justify-items:start")).toEqual(true);
    expect(html.includes("justify-items:center")).toEqual(true);
    expect(html.includes("justify-items:center-safe")).toEqual(true);
    expect(html.includes("justify-items:end")).toEqual(true);
    expect(html.includes("justify-items:end-safe")).toEqual(true);
    expect(html.includes("justify-items:stretch")).toEqual(true);
    expect(html.includes("justify-items:inherit")).toEqual(true);
    expect(html.includes("justify-items:initial")).toEqual(true);
    expect(html.includes("justify-items:revert")).toEqual(true);
    expect(html.includes("justify-items:revert-layer")).toEqual(true);
    expect(html.includes("justify-items:unset")).toEqual(true);
  });
});

describe("JustifySelfDemo", () => {
  it("organizes examples across auto stretching, self placement, safe overflow, and globals", () => {
    const html = renderToStaticMarkup(<JustifySelfDemo />);

    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Inline self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("justify-self:auto")).toEqual(true);
    expect(html.includes("justify-self:stretch")).toEqual(true);
    expect(html.includes("justify-self:start")).toEqual(true);
    expect(html.includes("justify-self:center")).toEqual(true);
    expect(html.includes("justify-self:center-safe")).toEqual(true);
    expect(html.includes("justify-self:end")).toEqual(true);
    expect(html.includes("justify-self:end-safe")).toEqual(true);
    expect(html.includes("justify-self:inherit")).toEqual(true);
    expect(html.includes("justify-self:initial")).toEqual(true);
    expect(html.includes("justify-self:revert")).toEqual(true);
    expect(html.includes("justify-self:revert-layer")).toEqual(true);
    expect(html.includes("justify-self:unset")).toEqual(true);
  });
});

describe("AlignContentDemo", () => {
  it("organizes examples across wrapped-row packing, distribution, baseline stretching, and globals", () => {
    const html = renderToStaticMarkup(<AlignContentDemo />);

    expect(html.includes("Wrapped-row packing")).toEqual(true);
    expect(html.includes("Distributed rows")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("align-content:normal")).toEqual(true);
    expect(html.includes("align-content:start")).toEqual(true);
    expect(html.includes("align-content:center")).toEqual(true);
    expect(html.includes("align-content:end")).toEqual(true);
    expect(html.includes("align-content:between")).toEqual(true);
    expect(html.includes("align-content:around")).toEqual(true);
    expect(html.includes("align-content:evenly")).toEqual(true);
    expect(html.includes("align-content:baseline")).toEqual(true);
    expect(html.includes("align-content:stretch")).toEqual(true);
    expect(html.includes("align-content:inherit")).toEqual(true);
    expect(html.includes("align-content:initial")).toEqual(true);
    expect(html.includes("align-content:revert")).toEqual(true);
    expect(html.includes("align-content:revert-layer")).toEqual(true);
    expect(html.includes("align-content:unset")).toEqual(true);
  });
});

describe("AlignItemsDemo", () => {
  it("organizes examples across cross-axis placement, safe overflow, baseline stretching, and globals", () => {
    const html = renderToStaticMarkup(<AlignItemsDemo />);

    expect(html.includes("Cross-axis placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("align-items:start")).toEqual(true);
    expect(html.includes("align-items:center")).toEqual(true);
    expect(html.includes("align-items:end")).toEqual(true);
    expect(html.includes("align-items:center-safe")).toEqual(true);
    expect(html.includes("align-items:end-safe")).toEqual(true);
    expect(html.includes("align-items:baseline")).toEqual(true);
    expect(html.includes("align-items:baseline-last")).toEqual(true);
    expect(html.includes("align-items:stretch")).toEqual(true);
    expect(html.includes("align-items:inherit")).toEqual(true);
    expect(html.includes("align-items:initial")).toEqual(true);
    expect(html.includes("align-items:revert")).toEqual(true);
    expect(html.includes("align-items:revert-layer")).toEqual(true);
    expect(html.includes("align-items:unset")).toEqual(true);
  });
});

describe("AlignSelfDemo", () => {
  it("organizes examples across auto stretching, self placement, safe overflow, baseline alignment, and globals", () => {
    const html = renderToStaticMarkup(<AlignSelfDemo />);

    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Cross-axis self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline self alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("align-self:auto")).toEqual(true);
    expect(html.includes("align-self:stretch")).toEqual(true);
    expect(html.includes("align-self:start")).toEqual(true);
    expect(html.includes("align-self:center")).toEqual(true);
    expect(html.includes("align-self:end")).toEqual(true);
    expect(html.includes("align-self:center-safe")).toEqual(true);
    expect(html.includes("align-self:end-safe")).toEqual(true);
    expect(html.includes("align-self:baseline")).toEqual(true);
    expect(html.includes("align-self:baseline-last")).toEqual(true);
    expect(html.includes("align-self:inherit")).toEqual(true);
    expect(html.includes("align-self:initial")).toEqual(true);
    expect(html.includes("align-self:revert")).toEqual(true);
    expect(html.includes("align-self:revert-layer")).toEqual(true);
    expect(html.includes("align-self:unset")).toEqual(true);
  });
});

describe("PlaceContentDemo", () => {
  it("organizes examples across two-axis packing, safe overflow, distribution, stretching, and globals", () => {
    const html = renderToStaticMarkup(<PlaceContentDemo />);

    expect(html.includes("Two-axis packing")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Distributed track spacing")).toEqual(true);
    expect(html.includes("Track stretching")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("place-content:center")).toEqual(true);
    expect(html.includes("place-content:start")).toEqual(true);
    expect(html.includes("place-content:end")).toEqual(true);
    expect(html.includes("place-content:center-safe")).toEqual(true);
    expect(html.includes("place-content:end-safe")).toEqual(true);
    expect(html.includes("place-content:between")).toEqual(true);
    expect(html.includes("place-content:around")).toEqual(true);
    expect(html.includes("place-content:evenly")).toEqual(true);
    expect(html.includes("place-content:stretch")).toEqual(true);
    expect(html.includes("place-content:inherit")).toEqual(true);
    expect(html.includes("place-content:initial")).toEqual(true);
    expect(html.includes("place-content:revert")).toEqual(true);
    expect(html.includes("place-content:revert-layer")).toEqual(true);
    expect(html.includes("place-content:unset")).toEqual(true);
  });
});

describe("PlaceItemsDemo", () => {
  it("organizes examples across two-axis item placement, safe overflow, baseline stretching, and globals", () => {
    const html = renderToStaticMarkup(<PlaceItemsDemo />);

    expect(html.includes("Two-axis item placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("place-items:center")).toEqual(true);
    expect(html.includes("place-items:start")).toEqual(true);
    expect(html.includes("place-items:end")).toEqual(true);
    expect(html.includes("place-items:center-safe")).toEqual(true);
    expect(html.includes("place-items:end-safe")).toEqual(true);
    expect(html.includes("place-items:baseline")).toEqual(true);
    expect(html.includes("place-items:stretch")).toEqual(true);
    expect(html.includes("place-items:inherit")).toEqual(true);
    expect(html.includes("place-items:initial")).toEqual(true);
    expect(html.includes("place-items:revert")).toEqual(true);
    expect(html.includes("place-items:revert-layer")).toEqual(true);
    expect(html.includes("place-items:unset")).toEqual(true);
  });
});

describe("PlaceSelfDemo", () => {
  it("organizes examples across auto stretching, two-axis self placement, safe overflow, and globals", () => {
    const html = renderToStaticMarkup(<PlaceSelfDemo />);

    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Two-axis self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("place-self:auto")).toEqual(true);
    expect(html.includes("place-self:stretch")).toEqual(true);
    expect(html.includes("place-self:start")).toEqual(true);
    expect(html.includes("place-self:center")).toEqual(true);
    expect(html.includes("place-self:end")).toEqual(true);
    expect(html.includes("place-self:center-safe")).toEqual(true);
    expect(html.includes("place-self:end-safe")).toEqual(true);
    expect(html.includes("place-self:inherit")).toEqual(true);
    expect(html.includes("place-self:initial")).toEqual(true);
    expect(html.includes("place-self:revert")).toEqual(true);
    expect(html.includes("place-self:revert-layer")).toEqual(true);
    expect(html.includes("place-self:unset")).toEqual(true);
  });
});
