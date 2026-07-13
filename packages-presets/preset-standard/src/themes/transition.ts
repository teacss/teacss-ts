/**
 * Animation/transition timing theme scale (#15). Consumed by `timing:`
 * (transition) and `animation-timing:`, mapping named easings to tuned
 * cubic-beziers. Durations/delays have no theme scale — they resolve purely
 * via the time handler (`duration:75` → `75ms`).
 */
export const timing = {
  accelerate: "cubic-bezier(0.4, 0, 1, 1)",
  decelerate: "cubic-bezier(0, 0, 0.2, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
  tooltip: "cubic-bezier(0.16, 1, 0.3, 1)",
} satisfies Record<string, string>;
