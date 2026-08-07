import { describe, expect, it } from "bun:test";
import { resolveNumber } from "./number-value-resolvers";

describe("resolveNumber", () => {
  it("normalizes TeaCSS numbers and fractions", () => {
    expect(resolveNumber("4")).toEqual(4);
    expect(resolveNumber("1/2")).toEqual(0.5);
    expect(resolveNumber("full")).toEqual(undefined);
  });

  it("keeps repeating fractions rounded after the percentage step", () => {
    expect(resolveNumber("1/3")).toEqual(0.3333333333);
    expect(resolveNumber("2/3")).toEqual(0.6666666667);
    expect(resolveNumber("-1/3")).toEqual(-0.3333333333);
    expect(resolveNumber("5/6")).toEqual(0.8333333333);
    expect(resolveNumber("1/12")).toEqual(0.0833333333);
  });

  it("preserves fallback presence for callers that distinguish theme tokens", () => {
    expect(resolveNumber("token")).toEqual(undefined);
    expect(resolveNumber("token", 4)).toEqual(4);
    expect(Number.isNaN(resolveNumber("token", "1rem"))).toEqual(true);
  });
});
