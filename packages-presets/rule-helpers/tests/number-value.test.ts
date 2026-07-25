import { describe, expect, it } from "bun:test";
import { resolveNumber } from "@teacss/rule-helpers/value-resolvers";

describe("resolveNumber", () => {
  it("normalizes TeaCSS numbers and fractions", () => {
    expect(resolveNumber("4")).toEqual(4);
    expect(resolveNumber("1/2")).toEqual(0.5);
    expect(resolveNumber("full")).toEqual(1);
  });

  it("preserves fallback presence for callers that distinguish theme tokens", () => {
    expect(resolveNumber("token")).toEqual(undefined);
    expect(resolveNumber("token", 4)).toEqual(4);
    expect(Number.isNaN(resolveNumber("token", "1rem"))).toEqual(true);
  });
});
