import { splitClassTokens } from "../../core/src/literal";
import { parseClassToken } from "../../core/src/token";

export const ACCEPTED_SEMANTIC_DELTA = "icon-property-last-wins-v1";

/**
 * Check-only oracle for the approved icon change; never used in measured code.
 * Icon has no cross-property edges or finalizers, so its new winner is always
 * present among historical survivors. Preserve every other token verbatim.
 */
export function projectHistoricalOutput(output: unknown): unknown {
  if (Array.isArray(output)) return output.map(projectHistoricalOutput);
  if (typeof output !== "string") return output;
  const tokens = splitClassTokens(output).map(parseClassToken);
  const iconKeys = tokens.map((token) => (token.property === "icon" || (token.keyword && token.body === "icon") ? JSON.stringify([token.keyword, token.conditions]) : undefined));
  const retained = tokens.filter((token, index) => {
    const key = iconKeys[index];
    return key === undefined || !tokens.some((other, otherIndex) => iconKeys[otherIndex] === key && ((!token.important && other.important) || (token.important === other.important && otherIndex > index)));
  });
  return retained.length === tokens.length ? output : retained.map((token) => token.raw).join(" ");
}

export function compareHistoricalOutputs(historical: readonly unknown[], actual: readonly unknown[], acceptIconDelta = true) {
  const expected = acceptIconDelta ? historical.map(projectHistoricalOutput) : historical;
  const deltas = expected.flatMap((value, index) => (JSON.stringify(value) === JSON.stringify(historical[index]) ? [] : [{ index, historical: historical[index], expected: value }]));
  const firstMismatch = actual.findIndex((value, index) => JSON.stringify(value) !== JSON.stringify(expected[index]));
  const mismatch = firstMismatch >= 0 ? firstMismatch : actual.length === expected.length ? -1 : Math.min(actual.length, expected.length);
  return { expected, deltas, mismatch, equal: mismatch < 0 };
}
