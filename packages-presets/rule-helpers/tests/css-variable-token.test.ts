import { describe, expect, it } from "bun:test";
import { isCssVariableToken } from "@teacss/rule-helpers/value-resolvers";

describe("isCssVariableToken", () => {
  it("accepts a variable name with an optional nonempty fallback", () => {
    expect(isCssVariableToken("$brand")).toEqual(true);
    expect(isCssVariableToken("$brand|red")).toEqual(true);
    expect(isCssVariableToken("$brand|0")).toEqual(true);
  });

  it("rejects empty or malformed variable tokens", () => {
    expect(isCssVariableToken("$")).toEqual(false);
    expect(isCssVariableToken("$brand|")).toEqual(false);
    expect(isCssVariableToken("$brand,other")).toEqual(false);
    expect(isCssVariableToken("$brand name")).toEqual(false);
  });
});
