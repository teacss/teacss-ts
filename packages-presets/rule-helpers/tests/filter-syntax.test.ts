import { describe, expect, it } from "bun:test";
import { isValidDropShadowArgument } from "@teacss/rule-helpers/css-value-syntax";

describe("drop-shadow argument grammar", () => {
  it("accepts unresolved substitutions before or after a color", () => {
    expect(isValidDropShadowArgument("var(--offsets) red")).toEqual(true);
    expect(isValidDropShadowArgument("red var(--offsets)")).toEqual(true);
  });

  it("rejects long ambiguous substitutions with two definite colors", () => {
    const ambiguous = `${"var(--x) ".repeat(24)}red blue`;

    expect(isValidDropShadowArgument(ambiguous)).toEqual(false);
  });
});
