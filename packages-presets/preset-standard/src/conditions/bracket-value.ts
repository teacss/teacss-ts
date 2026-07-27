import { normalizeArbitraryValue } from "@teacss/core";
import { decodeArbitraryValue } from "@teacss/rule-helpers";
import { findClosingParenthesis } from "@teacss/rule-helpers/css-syntax";

/** Decode a non-empty condition bracket while rejecting unbalanced functions or quotes. */
export function decodeConditionBracket(value: string): string | undefined {
  if (decodeArbitraryValue(value) == null) return undefined;
  const decoded = normalizeArbitraryValue(value);

  const wrapped = `(${decoded})`;
  return findClosingParenthesis(wrapped, 0) === wrapped.length - 1 ? decoded : undefined;
}
