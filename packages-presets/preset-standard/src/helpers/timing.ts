import { easingKeywords } from "../constants";
import type { Theme } from "../types";
import { h } from "./index";

/**
 * Resolve a transition/animation `timing-function` value (shared by `timing:` and
 * `animation-timing:`): bracket/cssvar/global or a CSS easing keyword stays literal;
 * otherwise a named theme curve becomes `var(--timing-<key>)`. Unknown bare values
 * return undefined (no blind pass-through).
 */
export function resolveTimingFunction(value: string, theme: Theme): string | undefined {
  const cssValue = h.bracket.cssvar.global(value);
  if (cssValue != null) return cssValue;
  if ((easingKeywords as readonly string[]).includes(value)) return value;
  if (theme.timing?.[value] != null) return `var(--timing-${value})`;
}

export function resolveNonnegativeTime(value: string, keywords: readonly string[] = []): string | undefined {
  const bracketValue = h.bracket(value);
  if (bracketValue != null) return bracketValue.split(",").some((item) => isNegativeTimeLiteral(item.trim())) ? undefined : bracketValue;

  const indirectValue = h.cssvar.global(value);
  if (indirectValue != null) return indirectValue;
  if (keywords.includes(value)) return value;

  const timeValue = h.time(value);
  return timeValue?.startsWith("-") ? undefined : timeValue;
}

const timeLiteralRE = /^([+-]?(?:\d+|\d*\.\d+)(?:e[+-]?\d+)?)(?:ms|s)?$/i;

function isNegativeTimeLiteral(value: string): boolean {
  const match = value.match(timeLiteralRE);
  return match != null && Number(match[1]) < 0;
}
