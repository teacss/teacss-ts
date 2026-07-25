import { describe, expect, it } from "bun:test";
import { isCssEasingValue, isCssTimeValue } from "@teacss/rule-helpers/css-value-syntax";
import { resolveNonnegativeTime, resolveTime } from "@teacss/rule-helpers/value-resolvers";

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
});

describe("TeaCSS time value resolvers", () => {
  it("resolves direct and arbitrary time values", () => {
    expect(resolveTime("150")).toEqual("150ms");
    expect(resolveTime("[1s,_200ms]")).toEqual("1s, 200ms");
  });

  it("rejects definite negative durations while allowing configured keywords", () => {
    expect(resolveNonnegativeTime("-1s")).toEqual(undefined);
    expect(resolveNonnegativeTime("[1s,_auto]", ["auto"])).toEqual("1s, auto");
  });
});
