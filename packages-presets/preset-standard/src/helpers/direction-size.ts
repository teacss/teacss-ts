import type { CSSValueInput, DynamicMatcher, RuleContext } from "@teacss/core";
import { getOwn, handler } from "@teacss/rule-helpers";
import { resolveNumber } from "@teacss/rule-helpers/value-resolvers";
import type { Theme } from "../types";
import { type DirectionKey, directionMap, directionSort, isDirectionKey } from "./mappings";

type DirectionSizeResolver = (size: string, context: RuleContext<Theme>, direction: DirectionKey) => string | number | undefined;

/**
 * Resolve a spacing scale value (shared by `p`/`m`, `scroll-m`/`scroll-p`, and the
 * layout edge rules `top`/`inset`/…):
 * - `-1x` (negative named key) → `calc(var(--spacing-1x) * -1)`
 * - `4` (number) → `calc(var(--spacing) * 4)` (`0` → `0`)
 * - `1x` (named scale key) → `var(--spacing-1x)`
 * - `full` / `auto` / fraction / `[…]` / `$x` → via the value handler chain
 *
 * Returns `undefined` when nothing matches (caller drops the declaration).
 */
export function resolveSpacingValue(size: string, theme: Theme): string | number | undefined {
  const spacing = getOwn(theme as unknown as Record<string, Theme["spacing"]>, "spacing");
  // Negative theme-token key, e.g. `m:-1x` -> calc(var(--spacing-1x) * -1).
  // Numeric negatives (`m:-4`) are handled by resolveNumber below; this branch
  // only covers named scale keys, which can't be negated arithmetically.
  if (size.startsWith("-")) {
    const key = size.slice(1);
    if (getOwn(spacing, key) != null && resolveNumber(key) == null) {
      return `calc(var(--spacing-${key}) * -1)`;
    }
  }

  const v = resolveNumber(size, getOwn(spacing, size));
  if (v != null) {
    if (!Number.isNaN(v)) return v === 0 ? 0 : `calc(var(--spacing) * ${v})`;
    return `var(--spacing-${size})`;
  }

  return handler.bracket.cssvar.global.auto.fraction.rem(size);
}

export function directionSize(propertyPrefix: string, resolveValue: DirectionSizeResolver = (size, { theme }) => resolveSpacingValue(size, theme)): DynamicMatcher<Theme> {
  return (([_, direction = "", size]: string[], context): CSSValueInput | undefined => {
    if (!isDirectionKey(direction)) return;
    const v = resolveValue(size, context, direction);
    if (v == null) return;
    return {
      [context.symbols.sort]: directionSort(direction),
      ...Object.fromEntries(directionMap[direction].map((suffix) => [`${propertyPrefix}${suffix}`, v])),
    };
  }) as DynamicMatcher<Theme>;
}
