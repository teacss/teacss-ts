import { describe, expect, it } from "bun:test";
import { areCssSubstitutionFallbacksValid, isCssLengthValue, normalizedCssIdentifier } from "./css-value-syntax";

describe("CSS identifier normalization", () => {
  it("lowercases ordinary values and decodes valid escaped identifiers", () => {
    expect(normalizedCssIdentifier("Display-P3")).toEqual("display-p3");
    expect(normalizedCssIdentifier("123ABC")).toEqual("123abc");
    expect(normalizedCssIdentifier("r\\65 d")).toEqual("red");
    expect(normalizedCssIdentifier("1\\41")).toEqual("1\\41");
  });
});

describe("complete CSS functions", () => {
  it("rejects non-functions and incomplete functions without changing valid calls", () => {
    expect(isCssLengthValue("auto")).toEqual(false);
    expect(isCssLengthValue("calc(1px + 2px)")).toEqual(true);
    expect(isCssLengthValue("calc(1px + 2px")).toEqual(false);
  });
});

describe("CSS substitution fallback validation", () => {
  it("bounds branching fallback state expansion", () => {
    const sixFallbacks = "var(--a,1px) var(--b,1px) var(--c,1px) var(--d,1px) var(--e,1px) var(--f,1px)";
    const sevenFallbacks = `${sixFallbacks} var(--g,1px)`;

    expect(areCssSubstitutionFallbacksValid(sixFallbacks, () => true)).toEqual(true);
    expect(areCssSubstitutionFallbacksValid(sevenFallbacks, () => true)).toEqual(false);
  });
});
