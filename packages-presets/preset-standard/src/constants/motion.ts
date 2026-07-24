import { placementKeywords } from "./foundations";

export const backfaceVisibilityValues = ["visible", "hidden"] as const;
export const perspectiveValues = ["none", "0", "800", "1.5", "800px", "2rem", "[800px]", "[calc(100px_+_1rem)]", "$perspective"] as const;
export const transformOriginValues = [...placementKeywords] as const;
export const transformStyleValues = ["flat", "preserve-3d"] as const;
export const transformValues = ["none"] as const;
export const transformBoxValues = ["border-box", "content-box", "fill-box", "stroke-box", "view-box"] as const;
export const rotateValues = ["none", "0", "45", "90", "180", "270", "360", "-45", "-90", "-180", "-270", "-360"] as const;
export const scaleValues = ["none"] as const;
export const translateValues = ["full"] as const;

export const transitionPropertyValues = ["none", "all", "colors", "opacity", "shadow", "transform"] as const;
export const transitionBehaviorValues = ["normal", "allow-discrete"] as const;
// Bare easing keywords accepted by `timing:` / `animation-timing:` (besides theme curves,
// brackets, cssvars, and globals). Functions like `steps()` / `cubic-bezier()` use `[…]`.
export const easingKeywords = ["linear", "ease", "ease-in", "ease-out", "ease-in-out", "step-start", "step-end"] as const;
