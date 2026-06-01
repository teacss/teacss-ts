import type { Theme } from "../types";

/**
 * Animation/transition theme scales (#15). Consumed by `duration:`/`timing:`
 * (transition) and `animation-duration:`/`animation-timing:`. Numeric durations
 * also resolve via the time handler (`duration:75`→`75ms`), so this scale mainly
 * adds named keys (`duration:none`, `timing:ease-in`→a tuned cubic-bezier).
 */
export const duration = {
  none: "0s",
  "75": "75ms",
  "100": "100ms",
  "150": "150ms",
  "200": "200ms",
  "300": "300ms",
  "500": "500ms",
  "700": "700ms",
  "1000": "1000ms",
} satisfies Record<string, string>;

export const timing = {
  "ease-in": "cubic-bezier(0.4, 0, 1, 1)",
  "ease-out": "cubic-bezier(0, 0, 0.2, 1)",
  "ease-in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
  tooltip: "cubic-bezier(0.16, 1, 0.3, 1)",
} satisfies Record<string, string>;
