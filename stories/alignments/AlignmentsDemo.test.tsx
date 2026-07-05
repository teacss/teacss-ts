import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { JustifyContentDemo } from "./AlignmentsDemo";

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
