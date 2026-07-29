import { handler } from "./standard-value-handler";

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
  return stringValue.endsWith("%") ? Number(stringValue.slice(0, -1)) / 100 : Number(resolved);
}
