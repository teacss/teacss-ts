import { describe, expect, it } from "bun:test";
import * as constants from "@teacss/preset-standard/constants";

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
});
