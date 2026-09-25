import { getOwn, h } from "@teacss/rule-helpers";
import { isCssEasingValue } from "@teacss/rule-helpers/css-value-syntax";
import { easingKeywords } from "../constants";
import type { Theme } from "../types";
import { standardThemeVariableName } from "./theme";

/**
 * Resolve a transition/animation `timing-function` value (shared by `timing:` and
 * `animation-timing:`): bracket/cssvar/global or a CSS easing keyword stays literal;
 * otherwise a named theme curve becomes `var(--timing-<key>)`. Unknown bare values
 * return undefined (no blind pass-through).
 */
export function resolveTimingFunction(value: string, theme: Theme): string | undefined {
  const indirect = h.cssvar.global(value);
  if (indirect != null) return indirect;
  const arbitrary = h.bracket(value);
  if (arbitrary != null) return isCssEasingValue(arbitrary) ? arbitrary : undefined;
  if ((easingKeywords as readonly string[]).includes(value)) return value;
  const timing = getOwn(theme as unknown as Record<string, Theme["timing"]>, "timing");
  if (getOwn(timing, value) != null) return `var(${standardThemeVariableName("timing", value)})`;
}
