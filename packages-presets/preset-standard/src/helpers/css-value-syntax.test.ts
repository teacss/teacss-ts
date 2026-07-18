import { describe, expect, it } from "bun:test";
import { areCssSubstitutionFallbacksValid } from "./css-value-syntax";

describe("CSS substitution fallback validation", () => {
  it("bounds branching fallback state expansion", () => {
    const sixFallbacks = "var(--a,1px) var(--b,1px) var(--c,1px) var(--d,1px) var(--e,1px) var(--f,1px)";
    const sevenFallbacks = `${sixFallbacks} var(--g,1px)`;

    expect(areCssSubstitutionFallbacksValid(sixFallbacks, () => true)).toEqual(true);
    expect(areCssSubstitutionFallbacksValid(sevenFallbacks, () => true)).toEqual(false);
  });
});
