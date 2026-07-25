import { describe, expect, it } from "bun:test";
import { hasInvalidTextShadowRadius, isNonnegativeLengthValue, splitShadowLayers } from "@teacss/rule-helpers/value-resolvers";

describe("shadow syntax", () => {
  it("splits only top-level shadow layers", () => {
    expect(splitShadowLayers("0 1px rgb(0, 0, 0), 0 2px var(--shadow, 0 0), one\\,two")).toEqual(["0 1px rgb(0, 0, 0)", "0 2px var(--shadow, 0 0)", "one\\,two"]);
  });

  it("reuses shared numeric validation without flattening nested functions", () => {
    expect(isNonnegativeLengthValue("[calc(1px_+_2px)]")).toEqual(true);
    expect(isNonnegativeLengthValue("[-1px]")).toEqual(false);
    expect(hasInvalidTextShadowRadius("0 1px color-mix(in srgb, red, blue), 0 1px -2px red")).toEqual(true);
  });
});
