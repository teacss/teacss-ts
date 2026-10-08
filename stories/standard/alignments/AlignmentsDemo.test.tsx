import { describe, expect, it } from "bun:test";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { AlignContentDemo, AlignItemsDemo, AlignSelfDemo, JustifyContentDemo, JustifyItemsDemo, JustifySelfDemo, PlaceContentDemo, PlaceItemsDemo, PlaceSelfDemo } from "./AlignmentsDemo";

describe("JustifyContentDemo", () => {
  it("organizes examples across packing, safe overflow, distribution, stretch, and globals", () => {
    const html = renderStoryNode(<JustifyContentDemo />);
    const oversizedItem = html.match(/<span class="[^"]*min-w:\[84px\][^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Packing modes")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Distributed spacing")).toEqual(true);
    expect(html.includes("Grid track stretching")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("juc:normal")).toEqual(true);
    expect(html.includes("juc:start")).toEqual(true);
    expect(html.includes("juc:center")).toEqual(true);
    expect(html.includes("juc:safe-center")).toEqual(true);
    expect(html.includes("juc:end")).toEqual(true);
    expect(html.includes("juc:safe-end")).toEqual(true);
    expect(html.includes("juc:space-between")).toEqual(true);
    expect(html.includes("juc:space-around")).toEqual(true);
    expect(html.includes("juc:space-evenly")).toEqual(true);
    expect(html.includes("juc:stretch")).toEqual(true);
    expect(html.includes("juc:inherit")).toEqual(true);
    expect(html.includes("juc:initial")).toEqual(true);
    expect(html.includes("juc:revert")).toEqual(true);
    expect(html.includes("juc:revert-layer")).toEqual(true);
    expect(html.includes("juc:unset")).toEqual(true);
    expect(html.includes("min-w:[84px]")).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(html.includes("main axis in flex layout and the inline axis in grid layout")).toEqual(true);
    expect(html.includes("main (inline) axis")).toEqual(false);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});

describe("JustifyItemsDemo", () => {
  it("organizes examples across default stretching, item placement, safe overflow, and globals", () => {
    const html = renderStoryNode(<JustifyItemsDemo />);
    const oversizedItem = html.match(/<span class="[^"]*min-w:\[108px\][^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Default and stretch")).toEqual(true);
    expect(html.includes("Inline item placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("jui:normal")).toEqual(true);
    expect(html.includes("jui:start")).toEqual(true);
    expect(html.includes("jui:center")).toEqual(true);
    expect(html.includes("jui:safe-center")).toEqual(true);
    expect(html.includes("jui:end")).toEqual(true);
    expect(html.includes("jui:safe-end")).toEqual(true);
    expect(html.includes("jui:stretch")).toEqual(true);
    expect(html.includes("jui:inherit")).toEqual(true);
    expect(html.includes("jui:initial")).toEqual(true);
    expect(html.includes("jui:revert")).toEqual(true);
    expect(html.includes("jui:revert-layer")).toEqual(true);
    expect(html.includes("jui:unset")).toEqual(true);
    expect(html.includes("min-w:[108px]")).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});

describe("JustifySelfDemo", () => {
  it("organizes examples across auto stretching, self placement, safe overflow, and globals", () => {
    const html = renderStoryNode(<JustifySelfDemo />);
    const oversizedItem = html.match(/<span class="[^"]*jus:safe-center[^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Inline self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("jus:auto")).toEqual(true);
    expect(html.includes("jus:stretch")).toEqual(true);
    expect(html.includes("jus:start")).toEqual(true);
    expect(html.includes("jus:center")).toEqual(true);
    expect(html.includes("jus:safe-center")).toEqual(true);
    expect(html.includes("jus:end")).toEqual(true);
    expect(html.includes("jus:safe-end")).toEqual(true);
    expect(html.includes("jus:inherit")).toEqual(true);
    expect(html.includes("jus:initial")).toEqual(true);
    expect(html.includes("jus:revert")).toEqual(true);
    expect(html.includes("jus:revert-layer")).toEqual(true);
    expect(html.includes("jus:unset")).toEqual(true);
    expect(html.includes("jus:safe-center min-w:[144px]")).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});

describe("AlignContentDemo", () => {
  it("organizes examples across wrapped-row packing, distribution, baseline stretching, and globals", () => {
    const html = renderStoryNode(<AlignContentDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Wrapped-row packing")).toEqual(true);
    expect(html.includes("Distributed rows")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("alc:normal")).toEqual(true);
    expect(html.includes("alc:start")).toEqual(true);
    expect(html.includes("alc:center")).toEqual(true);
    expect(html.includes("alc:end")).toEqual(true);
    expect(html.includes("alc:space-between")).toEqual(true);
    expect(html.includes("alc:space-around")).toEqual(true);
    expect(html.includes("alc:space-evenly")).toEqual(true);
    expect(html.includes("alc:baseline")).toEqual(true);
    expect(html.includes("alc:stretch")).toEqual(true);
    expect(html.includes("alc:inherit")).toEqual(true);
    expect(html.includes("alc:initial")).toEqual(true);
    expect(html.includes("alc:revert")).toEqual(true);
    expect(html.includes("alc:revert-layer")).toEqual(true);
    expect(html.includes("alc:unset")).toEqual(true);
    expect(html.includes("font-size:[22px]")).toEqual(true);
    expect(html.includes("font-size:[13px]")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(html.includes("cross axis of a multi-line flex container or the block axis of a grid container")).toEqual(true);
    expect(html.includes("only matters after content wraps")).toEqual(false);
  });
});

describe("AlignItemsDemo", () => {
  it("organizes examples across cross-axis placement, safe overflow, baseline stretching, and globals", () => {
    const html = renderStoryNode(<AlignItemsDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Cross-axis placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("ali:start")).toEqual(true);
    expect(html.includes("ali:center")).toEqual(true);
    expect(html.includes("ali:end")).toEqual(true);
    expect(html.includes("ali:safe-center")).toEqual(true);
    expect(html.includes("ali:safe-end")).toEqual(true);
    expect(html.includes("ali:baseline")).toEqual(true);
    expect(html.includes("ali:last")).toEqual(true);
    expect(html.includes("ali:stretch")).toEqual(true);
    expect(html.includes("ali:inherit")).toEqual(true);
    expect(html.includes("ali:initial")).toEqual(true);
    expect(html.includes("ali:revert")).toEqual(true);
    expect(html.includes("ali:revert-layer")).toEqual(true);
    expect(html.includes("ali:unset")).toEqual(true);
    expect(html.includes("min-h:[58px]")).toEqual(true);
    expect(html.includes("font-size:[22px]")).toEqual(true);
    expect(html.includes("font-size:[13px] p-t:[14px]")).toEqual(true);
    expect(html.includes("d:grid pli:center p-y:0")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(html.includes("cross axis in flex layout and the block axis in grid layout")).toEqual(true);
    expect(html.includes("cross (block) axis")).toEqual(false);
  });
});

describe("AlignSelfDemo", () => {
  it("organizes examples across auto stretching, self placement, safe overflow, baseline alignment, and globals", () => {
    const html = renderStoryNode(<AlignSelfDemo />);

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Cross-axis self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline self alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("als:auto")).toEqual(true);
    expect(html.includes("als:stretch")).toEqual(true);
    expect(html.includes("als:start")).toEqual(true);
    expect(html.includes("als:center")).toEqual(true);
    expect(html.includes("als:end")).toEqual(true);
    expect(html.includes("als:safe-center")).toEqual(true);
    expect(html.includes("als:safe-end")).toEqual(true);
    expect(html.includes("als:baseline")).toEqual(true);
    expect(html.includes("als:last")).toEqual(true);
    expect(html.includes("als:inherit")).toEqual(true);
    expect(html.includes("als:initial")).toEqual(true);
    expect(html.includes("als:revert")).toEqual(true);
    expect(html.includes("als:revert-layer")).toEqual(true);
    expect(html.includes("als:unset")).toEqual(true);
    expect(html.includes("als:safe-center min-h:[58px]")).toEqual(true);
    expect(html.includes("als:stretch d:grid pli:center p-y:0")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
  });
});

describe("PlaceContentDemo", () => {
  it("organizes examples across two-axis packing, safe overflow, distribution, stretching, and globals", () => {
    const html = renderStoryNode(<PlaceContentDemo />);
    const oversizedItem = html.match(/<span class="[^"]*min-h:\[104px\][^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Two-axis packing")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Distributed track spacing")).toEqual(true);
    expect(html.includes("Track stretching")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("plc:center")).toEqual(true);
    expect(html.includes("plc:start")).toEqual(true);
    expect(html.includes("plc:end")).toEqual(true);
    expect(html.includes("plc:safe-center")).toEqual(true);
    expect(html.includes("plc:safe-end")).toEqual(true);
    expect(html.includes("plc:space-between")).toEqual(true);
    expect(html.includes("plc:space-around")).toEqual(true);
    expect(html.includes("plc:space-evenly")).toEqual(true);
    expect(html.includes("plc:stretch")).toEqual(true);
    expect(html.includes("plc:inherit")).toEqual(true);
    expect(html.includes("plc:initial")).toEqual(true);
    expect(html.includes("plc:revert")).toEqual(true);
    expect(html.includes("plc:revert-layer")).toEqual(true);
    expect(html.includes("plc:unset")).toEqual(true);
    expect(html.includes("min-w:[112px] min-h:[104px]")).toEqual(true);
    expect(html.includes("overflow:auto")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});

describe("PlaceItemsDemo", () => {
  it("organizes examples across two-axis item placement, safe overflow, baseline stretching, and globals", () => {
    const html = renderStoryNode(<PlaceItemsDemo />);
    const oversizedItem = html.match(/<span class="[^"]*min-h:\[84px\][^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Two-axis item placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Baseline and stretch")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("pli:center")).toEqual(true);
    expect(html.includes("pli:start")).toEqual(true);
    expect(html.includes("pli:end")).toEqual(true);
    expect(html.includes("pli:safe-center")).toEqual(true);
    expect(html.includes("pli:safe-end")).toEqual(true);
    expect(html.includes("pli:baseline")).toEqual(true);
    expect(html.includes("pli:stretch")).toEqual(true);
    expect(html.includes("pli:inherit")).toEqual(true);
    expect(html.includes("pli:initial")).toEqual(true);
    expect(html.includes("pli:revert")).toEqual(true);
    expect(html.includes("pli:revert-layer")).toEqual(true);
    expect(html.includes("pli:unset")).toEqual(true);
    expect(html.includes("min-w:[112px] min-h:[84px]")).toEqual(true);
    expect(html.includes("font-size:[22px]")).toEqual(true);
    expect(html.includes("font-size:[13px]")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});

describe("PlaceSelfDemo", () => {
  it("organizes examples across auto stretching, two-axis self placement, safe overflow, and globals", () => {
    const html = renderStoryNode(<PlaceSelfDemo />);
    const oversizedItem = html.match(/<span class="[^"]*pls:safe-center[^"]*"/)?.[0] ?? "";

    expect(html.includes('style="')).toEqual(false);
    expect(html.includes("Auto and stretch")).toEqual(true);
    expect(html.includes("Two-axis self placement")).toEqual(true);
    expect(html.includes("Safe overflow alignment")).toEqual(true);
    expect(html.includes("Global keywords")).toEqual(true);
    expect(html.includes("pls:auto")).toEqual(true);
    expect(html.includes("pls:stretch")).toEqual(true);
    expect(html.includes("pls:start")).toEqual(true);
    expect(html.includes("pls:center")).toEqual(true);
    expect(html.includes("pls:end")).toEqual(true);
    expect(html.includes("pls:safe-center")).toEqual(true);
    expect(html.includes("pls:safe-end")).toEqual(true);
    expect(html.includes("pls:inherit")).toEqual(true);
    expect(html.includes("pls:initial")).toEqual(true);
    expect(html.includes("pls:revert")).toEqual(true);
    expect(html.includes("pls:revert-layer")).toEqual(true);
    expect(html.includes("pls:unset")).toEqual(true);
    expect(html.includes("pls:safe-center min-w:[144px] min-h:[88px]")).toEqual(true);
    expect(html.includes("pls:stretch d:grid pli:center p-y:0")).toEqual(true);
    expect(html.includes("do not guarantee visual differences")).toEqual(true);
    expect(oversizedItem.includes("min-w:[18px]")).toEqual(false);
  });
});
