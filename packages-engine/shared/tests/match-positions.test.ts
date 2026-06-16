import { describe, expect, it } from "bun:test";
import { getMatchedPositions, getPlainClassMatchedPositionsForPug } from "../src/match-positions";

describe("getMatchedPositions", () => {
  it("locates plain class names in markup", () => {
    const code = `<div class="p-4 mt-2"></div>`;
    expect(getMatchedPositions(code, ["p-4", "mt-2"])).toEqual([
      [12, 15, "p-4"],
      [16, 20, "mt-2"],
    ]);
  });

  it("reports every occurrence and stays sorted by start offset", () => {
    const code = `<div class="p-4 mt-2 p-4"></div>`;
    expect(getMatchedPositions(code, ["p-4", "mt-2"])).toEqual([
      [12, 15, "p-4"],
      [16, 20, "mt-2"],
      [21, 24, "p-4"],
    ]);
  });

  it("ignores classes that are not in the matched set", () => {
    const code = `<div class="p-4 unknown"></div>`;
    expect(getMatchedPositions(code, ["p-4"])).toEqual([[12, 15, "p-4"]]);
  });

  it("restricts results to includeRegex ranges", () => {
    const code = `p-4 <keep>p-4</keep> p-4`;
    const result = getMatchedPositions(code, ["p-4"], [], { includeRegex: [/<keep>.*?<\/keep>/g] });
    expect(result).toEqual([[10, 13, "p-4"]]);
  });

  it("blanks out excludeRegex ranges before matching", () => {
    const code = `p-4 <skip>p-4</skip>`;
    const result = getMatchedPositions(code, ["p-4"], [], { excludeRegex: [/<skip>.*?<\/skip>/g] });
    expect(result).toEqual([[0, 3, "p-4"]]);
  });

  it("appends extra annotations", () => {
    const code = `<div class="p-4"></div>`;
    const result = getMatchedPositions(code, ["p-4"], [{ offset: 0, length: 4, className: "extra" }]);
    expect(result).toContainEqual([0, 4, "extra"]);
  });
});

describe("getPlainClassMatchedPositionsForPug", () => {
  it("matches a class following a pug element dot", () => {
    expect(getPlainClassMatchedPositionsForPug("div.p-4", new Set(["p-4"]), 0)).toEqual([[4, 7, "p-4"]]);
  });

  it("offsets positions by the provided start", () => {
    expect(getPlainClassMatchedPositionsForPug("div.p-4", new Set(["p-4"]), 10)).toEqual([[14, 17, "p-4"]]);
  });

  it("matches variant classes only on an exact token", () => {
    expect(getPlainClassMatchedPositionsForPug("hover:scale-100", new Set(["hover:scale-100"]), 5)).toEqual([[5, 20, "hover:scale-100"]]);
    expect(getPlainClassMatchedPositionsForPug("div.hover:scale-100", new Set(["hover:scale-100"]), 0)).toEqual([]);
  });
});
