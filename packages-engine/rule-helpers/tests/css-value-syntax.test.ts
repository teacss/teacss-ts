import { describe, expect, it } from "bun:test";
import { areCssSubstitutionFallbacksValid, inferNumericFunction, isCssColorValue, isCssLengthPercentageValue, isCssLengthValue, isCssVariableSubstitutionValue, normalizedCssIdentifier, splitTopLevelCommas, splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";

describe("CSS value tokenizer facade", () => {
  it("normalizes identifiers without changing invalid escaped identifiers", () => {
    expect(normalizedCssIdentifier("Display-P3")).toEqual("display-p3");
    expect(normalizedCssIdentifier("123ABC")).toEqual("123abc");
    expect(normalizedCssIdentifier("r\\65 d")).toEqual("red");
    expect(normalizedCssIdentifier("1\\41")).toEqual("1\\41");
  });

  it("splits only at top-level separators", () => {
    expect(splitTopLevelCommas('rgb(1, 2, 3), "a,b", [x,y], {z,w}')).toEqual(["rgb(1, 2, 3)", '"a,b"', "[x,y]", "{z,w}"]);
    expect(splitTopLevelWhitespace('calc(1px + 2px) "two words" / var(--alpha, 50%)')).toEqual(["calc(1px + 2px)", '"two words"', "/", "var(--alpha, 50%)"]);
    expect(splitTopLevelCommas("one\\,two, three")).toEqual(["one\\,two", "three"]);
  });
});

describe("CSS substitution facade", () => {
  it("rejects non-functions and incomplete functions without changing valid calls", () => {
    expect(isCssLengthValue("auto")).toEqual(false);
    expect(isCssLengthValue("calc(1px + 2px)")).toEqual(true);
    expect(isCssLengthValue("calc(1px + 2px")).toEqual(false);
  });

  it("validates complete variable and environment substitutions", () => {
    expect(isCssVariableSubstitutionValue("var(--space, 1rem)")).toEqual(true);
    expect(isCssVariableSubstitutionValue("env(safe-area-inset-top, 0px)")).toEqual(true);
    expect(isCssVariableSubstitutionValue("var(color, red)")).toEqual(false);
    expect(isCssVariableSubstitutionValue("var(--space, 1rem")).toEqual(false);
  });

  it("validates every reachable substitution fallback", () => {
    expect(areCssSubstitutionFallbacksValid("var(--space, env(safe-area-inset-top, 1rem))", (candidate) => candidate !== "1rem")).toEqual(false);
    expect(areCssSubstitutionFallbacksValid("calc(var(--space, 1rem) + 2px)", (candidate) => candidate.includes("px") || candidate.includes("var("))).toEqual(true);
  });

  it("bounds branching fallback state expansion", () => {
    const sixFallbacks = "var(--a,1px) var(--b,1px) var(--c,1px) var(--d,1px) var(--e,1px) var(--f,1px)";
    const sevenFallbacks = `${sixFallbacks} var(--g,1px)`;

    expect(areCssSubstitutionFallbacksValid(sixFallbacks, () => true)).toEqual(true);
    expect(areCssSubstitutionFallbacksValid(sevenFallbacks, () => true)).toEqual(false);
  });
});

describe("CSS numeric facade", () => {
  it("keeps numeric inference and length-percentage validation stable", () => {
    expect(inferNumericFunction("calc(1rem + 10%)", new Set(), false, true)).toEqual("length-percentage");
    expect(inferNumericFunction("calc(1rem + 2deg)", new Set(), false, true)).toEqual(undefined);
    expect(isCssLengthPercentageValue("min(10%, 2rem)")).toEqual(true);
    expect(isCssLengthValue("min(10%, 2rem)")).toEqual(false);
  });

  it("reads rpx as a length unit, in any case", () => {
    expect(isCssLengthValue("10rpx")).toEqual(true);
    expect(isCssLengthValue("10RPX")).toEqual(true);
    expect(isCssLengthPercentageValue("-10rpx")).toEqual(true);
    expect(isCssLengthValue("calc(10rpx + 1px)")).toEqual(true);
    expect(isCssLengthValue("max(10rpx, 1px)")).toEqual(true);
    expect(inferNumericFunction("calc(10rpx * 2)", new Set())).toEqual("length");
    expect(isCssLengthValue("calc(10rpx + 1deg)")).toEqual(false);
  });

  it("rejects a trailing bare dot inside math functions (a CSS number never ends in '.')", () => {
    expect(isCssLengthValue("calc(1.px)")).toEqual(false);
    expect(isCssLengthValue("min(1.px, 2px)")).toEqual(false);
    expect(inferNumericFunction("calc(1.)", new Set())).toEqual(undefined);
    expect(isCssLengthValue("calc(1.5px)")).toEqual(true);
    expect(isCssLengthValue("calc(.5px)")).toEqual(true);
    expect(isCssLengthValue("calc(1e2px)")).toEqual(true);
  });
});

describe("CSS color facade", () => {
  it("keeps complete color grammar validation stable", () => {
    expect(isCssColorValue("oklch(70% 0.1 200 / 50%)")).toEqual(true);
    expect(isCssColorValue("color-mix(in oklab, red 20%, var(--accent))")).toEqual(true);
    expect(isCssColorValue("rgb(255, 0, 0) trailing")).toEqual(false);
    expect(isCssColorValue("#12")).toEqual(false);
  });

  // light-dark() and contrast-color() had no coverage anywhere, so their arity
  // and nested-color rules were unpinned.
  it("requires light-dark() to take exactly two colors", () => {
    expect(isCssColorValue("light-dark(white, black)")).toEqual(true);
    expect(isCssColorValue("light-dark(#fff, #000)")).toEqual(true);
    expect(isCssColorValue("light-dark(oklch(0.7 0.1 200), red)")).toEqual(true);
    expect(isCssColorValue("light-dark(white)")).toEqual(false);
    expect(isCssColorValue("light-dark(white, black, red)")).toEqual(false);
    expect(isCssColorValue("light-dark(notacolor, black)")).toEqual(false);
  });

  it("requires contrast-color() to take exactly one color", () => {
    expect(isCssColorValue("contrast-color(red)")).toEqual(true);
    expect(isCssColorValue("contrast-color(oklch(0.7 0.1 200))")).toEqual(true);
    expect(isCssColorValue("contrast-color()")).toEqual(false);
    expect(isCssColorValue("contrast-color(red, blue)")).toEqual(false);
  });

  // `hsla()` and `oklab()` are registered but no value anywhere in the repo
  // reaches the validator through them.
  it("accepts hsla() and oklab() in both channel syntaxes", () => {
    expect(isCssColorValue("hsla(0, 100%, 50%, 0.5)")).toEqual(true);
    expect(isCssColorValue("hsla(0 100% 50% / 50%)")).toEqual(true);
    expect(isCssColorValue("hsla(0, 100%)")).toEqual(false);
    expect(isCssColorValue("oklab(0.5 0.1 -0.1)")).toEqual(true);
    expect(isCssColorValue("oklab(0.5 0.1 -0.1 / 50%)")).toEqual(true);
    expect(isCssColorValue("oklab(0.5 0.1)")).toEqual(false);
  });

  it("accepts the legacy comma channel syntax without mixing number and percentage", () => {
    expect(isCssColorValue("rgb(0, 0, 0)")).toEqual(true);
    expect(isCssColorValue("rgba(0, 0, 0, 0.5)")).toEqual(true);
    expect(isCssColorValue("rgb(0%, 0%, 0%)")).toEqual(true);
    expect(isCssColorValue("rgba(0%, 0%, 0%, 50%)")).toEqual(true);
    expect(isCssColorValue("hsl(0, 100%, 50%)")).toEqual(true);
    expect(isCssColorValue("rgb(0, 0)")).toEqual(false);
    // Legacy rgb() takes all numbers or all percentages, never a mix.
    expect(isCssColorValue("rgb(0, 0%, 0)")).toEqual(false);
  });

  it("accepts relative color syntax only where the origin and channels fit", () => {
    expect(isCssColorValue("oklch(from red l c h)")).toEqual(true);
    expect(isCssColorValue("rgb(from red r g b)")).toEqual(true);
    expect(isCssColorValue("hsl(from var(--x) h s l)")).toEqual(true);
    expect(isCssColorValue("lab(from red l a b / 50%)")).toEqual(true);
    // A channel name that belongs to no color space.
    expect(isCssColorValue("oklch(from red bogus c h)")).toEqual(false);
    // device-cmyk() has no relative form.
    expect(isCssColorValue("device-cmyk(from red c m y k)")).toEqual(false);
  });

  it("keeps each HDR color space to its own relative channel names", () => {
    expect(isCssColorValue("jzczhz(from red j c h)")).toEqual(true);
    expect(isCssColorValue("jzazbz(from red j a b)")).toEqual(true);
    expect(isCssColorValue("ictcp(from red i ct cp)")).toEqual(true);
    // `l` belongs to lch, not jzczhz.
    expect(isCssColorValue("jzczhz(from red l c h)")).toEqual(false);
  });
});
