import { handler } from "./standard-value-handler";
import { round } from "./standard-value-resolvers";

/**
 * Resolve a TeaCSS number or fraction to a numeric multiplier.
 *
 * A caller-supplied fallback is normalized with `Number`, preserving `NaN` so
 * callers can distinguish a present nonnumeric token from a missing token.
 */
export function resolveNumber(value: string, fallback?: string | number): number | undefined {
  const resolved = handler.fraction.number(value) ?? fallback;
  if (resolved == null) return;

  const stringValue = String(resolved);
  // Re-round after the /100 step: dividing the rounded percentage string
  // reintroduces binary float noise (1/3 → 0.33333333333299997).
  return stringValue.endsWith("%") ? round(Number(stringValue.slice(0, -1)) / 100) : Number(resolved);
}
