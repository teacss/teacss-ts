import { describe, expect, it } from "bun:test";
import { applyOpacity, isValidOpacityModifier, resolveAlphaValue, splitOpacity } from "@teacss/rule-helpers/value-resolvers";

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
    expect(resolveAlphaValue("0.5")).toEqual("0.5");
    expect(resolveAlphaValue("[calc(50%)]")).toEqual("calc(50%)");
    expect(applyOpacity("red", "40")).toEqual("color-mix(in oklab, red 40%, transparent)");
    expect(applyOpacity("red", "invalid")).toEqual("red");
  });
});
