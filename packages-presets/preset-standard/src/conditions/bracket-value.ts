import { normalizeArbitraryValue } from "@teacss/core";
import { decodeArbitraryValue } from "@teacss/rule-helpers";
import { findClosingParenthesis } from "@teacss/rule-helpers/css-syntax";
import { isCssLengthValue } from "@teacss/rule-helpers/css-value-syntax";

/** Decode a non-empty condition bracket while rejecting unbalanced functions or quotes. */
export function decodeConditionBracket(value: string): string | undefined {
  if (decodeArbitraryValue(value) == null) return undefined;
  const decoded = normalizeArbitraryValue(value);

  const wrapped = `(${decoded})`;
  return findClosingParenthesis(wrapped, 0) === wrapped.length - 1 ? decoded : undefined;
}

/** `var(` that is the function itself, not the tail of another name such as `--var(`. */
const varCallRE = /(?<![\w\\-]|[^\0-\x7f])var\(/i;

/** Decode a bracket that is a length a width query can compare: `var()` is not substituted in a media or container query. */
export function decodeQueryLength(value: string): string | undefined {
  const length = decodeConditionBracket(value);
  return length != null && isCssLengthValue(length.trim()) && !varCallRE.test(length) ? length : undefined;
}
