import { describe, expect, it } from "bun:test";
import * as constants from "./constants";

describe("@teacss/preset-standard/constants", () => {
  it("exposes property values without mixing in CSS-wide keywords", () => {
    const globalKeywords = new Set<string>(constants.globalKeywords);
    const exportedArraysWithGlobals = Object.entries(constants)
      .filter(([name, values]) => name !== "globalKeywords" && Array.isArray(values) && values.some((value) => globalKeywords.has(String(value))))
      .map(([name]) => name);

    expect(constants.boxDecorationValues).toEqual(["slice", "clone"]);
    expect(exportedArraysWithGlobals).toEqual([]);
  });

  it("exposes CSS-wide keywords separately", () => {
    expect(constants.globalKeywords).toEqual(["inherit", "initial", "revert", "revert-layer", "unset"]);
  });

  it("exports the correctly spelled multiplier keyword name with a compatible alias", () => {
    expect(constants.multiplierKeywords).toEqual(["1x", "2x", "3x", "4x", "5x", "6x", "7x", "8x", "9x"]);
    expect(constants.multiplerKeywords).toEqual(constants.multiplierKeywords);
  });

  it("does not expose removed legacy property values", () => {
    expect(constants.overflowValues).toEqual(["auto", "hidden", "clip", "visible", "scroll"]);
    expect(constants.textOrientationValues).toEqual(["mixed", "upright", "sideways"]);
    expect(constants.wordBreakValues).toEqual(["normal", "break-all", "keep-all", "auto-phrase", "manual"]);
    expect(Object.hasOwn(constants, "imageOrientationValues")).toEqual(false);
  });
});
