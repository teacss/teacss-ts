import { describe, expect, it } from "bun:test";
import { isCssEasingValue, isCssTimeValue } from "./css-timing-syntax";

describe("CSS time and easing syntax", () => {
  it("recognizes complete CSS time values", () => {
    expect(isCssTimeValue("150ms")).toEqual(true);
    expect(isCssTimeValue("calc(1s + 200ms)")).toEqual(true);
    expect(isCssTimeValue("150")).toEqual(false);
  });

  it("validates CSS easing keywords and functions", () => {
    expect(isCssEasingValue("ease-in")).toEqual(true);
    expect(isCssEasingValue("cubic-bezier(0.1, 0.7, 1, 0.1)")).toEqual(true);
    expect(isCssEasingValue("cubic-bezier(2, 0, 1, 1)")).toEqual(false);
  });

  it("matches easing keywords and function names case-insensitively", () => {
    expect(isCssEasingValue("EASE")).toEqual(true);
    expect(isCssEasingValue("Ease-In-Out")).toEqual(true);
    expect(isCssEasingValue("CUBIC-BEZIER(0, 0, 1, 1)")).toEqual(true);
    expect(isCssEasingValue("STEPS(2, END)")).toEqual(true);
    expect(isCssEasingValue("steps(2, JUMP-NONE)")).toEqual(true);
    expect(isCssEasingValue("LINEAR(0, 0.5 50%, 1)")).toEqual(true);
    expect(isCssEasingValue("EASE-TYPO")).toEqual(false);
  });
});
