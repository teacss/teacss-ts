import { describe, expect, it } from "bun:test";
import { applyOpacity, isValidOpacityModifier, resolveAlphaValue, splitOpacity } from "./color-opacity";

describe("color opacity helpers", () => {
  it("validates the TeaCSS integer opacity modifier", () => {
    expect(isValidOpacityModifier("0")).toEqual(true);
    expect(isValidOpacityModifier("100")).toEqual(true);
    expect(isValidOpacityModifier("101")).toEqual(false);
  });

  it("splits only a top-level opacity modifier", () => {
    expect(splitOpacity("color-mix(in oklab, red 50%, blue)/40")).toEqual(["color-mix(in oklab, red 50%, blue)", "40"]);
    expect(splitOpacity("var(--color, red/20%)")).toEqual(["var(--color, red/20%)"]);
  });

  it("resolves alpha values and applies valid color opacity", () => {
    expect(resolveAlphaValue("50")).toEqual("50%");
    expect(resolveAlphaValue("0.5")).toEqual("0.5%");
    expect(resolveAlphaValue(".5")).toEqual(".5%");
    expect(resolveAlphaValue("1e2")).toEqual("1e2%");
    expect(resolveAlphaValue("[0.5]")).toEqual("0.5");
    expect(resolveAlphaValue("[calc(50%)]")).toEqual("calc(50%)");
    expect(applyOpacity("red", "40")).toEqual("color-mix(in oklab, red 40%, transparent)");
    // An invalid modifier throws instead of silently passing the color
    // through; callers pre-validate with isValidOpacityModifier.
    expect(() => applyOpacity("red", "invalid")).toThrow("invalid opacity modifier");
    expect(() => applyOpacity("red", "0.5")).toThrow("invalid opacity modifier");
  });
});
