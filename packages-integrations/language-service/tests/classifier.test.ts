import { describe, expect, it } from "bun:test";
import { createSegmentClassifier } from "../src/utils/classifier";

describe("createSegmentClassifier", () => {
  const classify = createSegmentClassifier({ colors: { red: {}, gray: {} }, breakpoint: { sm: {}, lg: {} } });

  it("recognizes palette families, literals, and arbitrary color values", () => {
    expect(classify.isColorValue?.("red-500")).toBe(true);
    expect(classify.isColorValue?.("gray-700/50")).toBe(true);
    expect(classify.isColorValue?.("[#0f766e]")).toBe(true);
    expect(classify.isColorValue?.("oklch(60%_0.2_180)")).toBe(true);
    expect(classify.isColorValue?.("hwb(180_20%_10%)")).toEqual(true);
    expect(classify.isColorValue?.("device-cmyk(0_1_1_0)")).toEqual(true);
    expect(classify.isColorValue?.("blue-500")).toBe(false);
  });

  it("recognizes configured and at-rule breakpoint conditions", () => {
    expect(classify.isBreakpoint?.("sm")).toBe(true);
    expect(classify.isBreakpoint?.("max-lg")).toBe(true);
    expect(classify.isBreakpoint?.("media print")).toBe(true);
    expect(classify.isBreakpoint?.("hover")).toBe(false);
  });
});
