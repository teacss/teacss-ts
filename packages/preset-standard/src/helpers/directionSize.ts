import type { CSSEntries, DynamicMatcher } from "@teacss/core";
import type { Theme } from "../types";
import { handler } from "./index";
import { directionMap } from "./mappings";

export function numberResolver(size: string, defaultValue?: string | number): number | undefined {
  const v = handler.fraction.number(size) ?? defaultValue;

  if (v != null) {
    let num = Number(v);
    if (String(v).endsWith("%")) {
      num = Number(String(v).slice(0, -1)) / 100;
    }

    return num;
  }
}

export function directionSize(propertyPrefix: string): DynamicMatcher<Theme> {
  return (([_, direction, size]: string[], { theme }): CSSEntries | undefined => {
    let v: string | number | undefined;

    // Negative theme-token key, e.g. `m:-1x` -> calc(var(--spacing-1x) * -1).
    // Numeric negatives (`m:-4`) are handled by numberResolver below; this branch
    // only covers named scale keys, which can't be negated arithmetically.
    if (size.startsWith("-")) {
      const key = size.slice(1);
      if (theme.spacing?.[key] != null && numberResolver(key) == null) {
        const propertyValue = `calc(var(--spacing-${key}) * -1)`;
        return directionMap[direction].map((i) => [`${propertyPrefix}${i}`, propertyValue]);
      }
    }

    v = numberResolver(size, theme.spacing?.[size]);

    if (v != null) {
      if (!Number.isNaN(v)) {
        const propertyValue = v === 0 ? 0 : `calc(var(--spacing) * ${v})`;
        return directionMap[direction].map((i) => [`${propertyPrefix}${i}`, propertyValue]);
      } else {
        const propertyValue = `var(--spacing-${size})`;
        return directionMap[direction].map((i) => [`${propertyPrefix}${i}`, propertyValue]);
      }
    }

    v = handler.bracket.cssvar.global.auto.fraction.rem(size);

    if (v != null) {
      return directionMap[direction].map((i) => [`${propertyPrefix}${i}`, v]);
    }
  }) as DynamicMatcher<Theme>;
}
