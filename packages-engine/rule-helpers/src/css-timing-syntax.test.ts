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

  it("requires integer token syntax for literal step counts", () => {
    expect(isCssEasingValue("steps(1)")).toEqual(true);
    expect(isCssEasingValue("steps(+2, jump-none)")).toEqual(true);
    expect(isCssEasingValue("steps(02)")).toEqual(true);
    expect(isCssEasingValue(`steps(${"9".repeat(400)})`)).toEqual(true);
    expect(isCssEasingValue("steps(calc(1.5))")).toEqual(true);
    expect(isCssEasingValue("steps(var(--count))")).toEqual(true);
    expect(isCssEasingValue("steps(1.0)")).toEqual(false);
    expect(isCssEasingValue("steps(1e0)")).toEqual(false);
    expect(isCssEasingValue("steps(2.0, jump-none)")).toEqual(false);
    expect(isCssEasingValue("steps(0)")).toEqual(false);
    expect(isCssEasingValue("steps(-1)")).toEqual(false);
    expect(isCssEasingValue(`steps(-${"9".repeat(400)})`)).toEqual(false);
    expect(isCssEasingValue("steps(1, jump-none)")).toEqual(false);
  });

  it("accepts linear stop percentages before or after their output number", () => {
    expect(isCssEasingValue("linear(0% 0, 100% 1)")).toEqual(true);
    expect(isCssEasingValue("linear(0% 50% 0, 100% 1)")).toEqual(true);
    expect(isCssEasingValue("linear(0 0% 50%, 1 100%)")).toEqual(true);
    expect(isCssEasingValue("linear(calc(0%) calc(0), calc(100%) calc(1))")).toEqual(true);
    expect(isCssEasingValue("linear(0% 0 50%, 1)")).toEqual(false);
    expect(isCssEasingValue("linear(0 1, 1)")).toEqual(false);
    expect(isCssEasingValue("linear(0%, 100%)")).toEqual(false);
    expect(isCssEasingValue("linear(0% 50% 75% 0, 1)")).toEqual(false);
  });

  it("accepts a single linear stop according to the editor's draft without requiring browser support", () => {
    expect(isCssEasingValue("linear(0)")).toEqual(true);
    expect(isCssEasingValue("linear(0.5)")).toEqual(true);
    expect(isCssEasingValue("linear(-1)")).toEqual(true);
    expect(isCssEasingValue("linear(0 50%)")).toEqual(true);
    expect(isCssEasingValue("linear(0 0% 100%)")).toEqual(true);
    expect(isCssEasingValue("linear(0% 100% 0)")).toEqual(true);
    expect(isCssEasingValue("linear(calc(0))")).toEqual(true);
    expect(isCssEasingValue("linear(0), ease")).toEqual(true);
    expect(isCssEasingValue("linear(0, 0)")).toEqual(true);
    expect(isCssEasingValue("linear(0, 1)")).toEqual(true);
  });

  it("still requires a complete number-bearing stop in every linear argument", () => {
    expect(isCssEasingValue("linear()")).toEqual(false);
    expect(isCssEasingValue("linear(0,)")).toEqual(false);
    expect(isCssEasingValue("linear(,0)")).toEqual(false);
    expect(isCssEasingValue("linear(0%)")).toEqual(false);
    expect(isCssEasingValue("linear(0px)")).toEqual(false);
    expect(isCssEasingValue("linear(0), linear()")).toEqual(false);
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
