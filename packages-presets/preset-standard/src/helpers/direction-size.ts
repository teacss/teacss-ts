import type { CSSValueInput, DynamicMatcher, RuleContext } from "@teacss/core";
import { getOwn, handler } from "@teacss/rule-helpers";
import { splitTopLevelWhitespace } from "@teacss/rule-helpers/css-value-syntax";
import { resolveNumber } from "@teacss/rule-helpers/value-resolvers";
import type { Theme } from "../types";
import { type DirectionKey, directionMap, directionMaximumComponents, directionSort, isDirectionKey } from "./mappings";
import { standardThemeVariableName } from "./theme";

type DirectionSizeResolver = (size: string, context: RuleContext<Theme>, direction: DirectionKey) => string | number | undefined;

/**
 * Resolve a spacing scale value (shared by `p`/`m`, `scroll-m`/`scroll-p`, and the
 * layout edge rules `top`/`inset`/…):
 * - `-1x` (negative named key) → `calc(var(--spacing-1x) * -1)`
 * - `4` (number) → `calc(var(--spacing) * 4)` (`0` → `0`)
 * - `1x` (named scale key) → `var(--spacing-1x)`
 * - `1/2` (fraction) → `50%`, a percentage of the containing block
 * - `auto` / `[…]` / `$x` → via the value handler chain
 *
 * Bracket values are limited to `maximumComponents` whitespace-separated
 * components so direction-suffixed longhands cannot receive shorthand lists.
 *
 * Returns `undefined` when nothing matches (caller drops the declaration).
 */
export function resolveSpacingValue(size: string, theme: Theme, maximumComponents = 4): string | number | undefined {
  const spacing = getOwn(theme as unknown as Record<string, Theme["spacing"]>, "spacing");
  // Negative theme-token key, e.g. `m:-1x` -> calc(var(--spacing-1x) * -1).
  // Numeric negatives (`m:-4`) are handled by resolveNumber below; this branch
  // only covers named scale keys, which can't be negated arithmetically.
  if (size.startsWith("-")) {
    const key = size.slice(1);
    if (getOwn(spacing, key) != null && resolveNumber(key) == null) {
      return `calc(var(${standardThemeVariableName("spacing", key)}) * -1)`;
    }
  }

  // A fraction is a percentage of the containing block, not a spacing
  // multiplier, so it resolves before the numeric scale sees it.
  const percentage = handler.fraction(size);
  if (percentage != null) return percentage;

  const v = resolveNumber(size, getOwn(spacing, size));
  if (v != null) {
    if (!Number.isNaN(v)) return v === 0 ? 0 : `calc(var(--spacing) * ${v})`;
    return `var(${standardThemeVariableName("spacing", size)})`;
  }

  const arbitrary = handler.bracket(size);
  if (arbitrary != null) {
    const components = splitTopLevelWhitespace(arbitrary);
    return components.length >= 1 && components.length <= maximumComponents ? arbitrary : undefined;
  }

  return handler.cssvar.global.auto.fraction.rem(size);
}

export function directionSize(propertyPrefix: string, resolveValue: DirectionSizeResolver = (size, { theme }, direction) => resolveSpacingValue(size, theme, directionMaximumComponents(direction))): DynamicMatcher<Theme> {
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
