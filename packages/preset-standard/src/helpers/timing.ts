import { easingKeywords } from "../constants";
import type { Theme } from "../types";
import { h } from "./index";

/**
 * Resolve a transition/animation `timing-function` value (shared by `timing:` and
 * `animation-timing:`): a theme easing → `var(--timing-<key>)`; otherwise
 * bracket/cssvar/global; otherwise a whitelisted CSS easing keyword; else undefined
 * (no blind pass-through).
 */
export function resolveTimingFunction(value: string, theme: Theme): string | undefined {
  if (theme.timing?.[value] != null) return `var(--timing-${value})`;
  return h.bracket.cssvar.global(value) ?? ((easingKeywords as readonly string[]).includes(value) ? value : undefined);
}
