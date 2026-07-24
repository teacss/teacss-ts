export const animationCompositionValues = ["replace", "add", "accumulate"] as const;
export const timelineAxisValues = ["block", "inline", "x", "y"] as const; // scroll-timeline-axis / view-timeline-axis
export const overflowAnchorValues = ["auto", "none"] as const;
export const wrapFlowValues = ["auto", "both", "start", "end", "minimum", "maximum", "clear"] as const;
export const wrapThroughValues = ["wrap", "none"] as const;
export const pageValues = ["auto"] as const;
export const overlayValues = ["auto", "none"] as const;
export const anchorScopeValues = ["none", "all"] as const;
export const positionTryOrderValues = ["normal", "most-width", "most-height", "most-block-size", "most-inline-size"] as const;
export const positionVisibilityValues = ["always", "anchor-valid", "anchor-visible", "no-overflow"] as const;
export const minIntrinsicSizingValues = ["legacy", "zero-if-scroll", "zero-if-extrinsic"] as const;
export const interpolateSizeValues = ["numeric-only", "allow-keywords"] as const;
export const scrollMarkerGroupValues = ["none", "before", "after", "links", "tabs"] as const;
export const scrollTargetGroupValues = ["auto", "none"] as const;
export const scrollInitialTargetValues = ["none", "nearest"] as const;
export const caretAnimationValues = ["auto", "manual"] as const;
export const interactivityValues = ["auto", "inert"] as const;
export const interestDelayValues = ["normal"] as const;
export const navValues = ["auto"] as const;
export const windowDragValues = ["none", "move"] as const;
export const spatialNavigationContainValues = ["auto", "contain"] as const;
export const spatialNavigationActionValues = ["auto", "focus", "scroll"] as const;
export const spatialNavigationFunctionValues = ["normal", "grid"] as const;
export const dynamicRangeLimitValues = ["standard", "no-limit", "constrained"] as const;
export const viewTransitionGroupValues = ["normal", "contain", "nearest"] as const;
export const viewTransitionScopeValues = ["none", "all"] as const;
// `position-area` single keywords (CSS anchor positioning); two-keyword combinations go via `[…]`.
export const positionAreaValues = [
  "center",
  "top",
  "bottom",
  "left",
  "right",
  "span-top",
  "span-bottom",
  "span-left",
  "span-right",
  "start",
  "end",
  "self-start",
  "self-end",
  "span-start",
  "span-end",
  "span-self-start",
  "span-self-end",
  "span-all",
  "x-start",
  "x-end",
  "span-x-start",
  "span-x-end",
  "self-x-start",
  "self-x-end",
  "span-self-x-start",
  "span-self-x-end",
  "y-start",
  "y-end",
  "span-y-start",
  "span-y-end",
  "self-y-start",
  "self-y-end",
  "span-self-y-start",
  "span-self-y-end",
  "block-start",
  "block-end",
  "span-block-start",
  "span-block-end",
  "self-block-start",
  "self-block-end",
  "span-self-block-start",
  "span-self-block-end",
  "inline-start",
  "inline-end",
  "span-inline-start",
  "span-inline-end",
  "self-inline-start",
  "self-inline-end",
  "span-self-inline-start",
  "span-self-inline-end",
] as const;
export const positionTryValues = ["none", "flip-block", "flip-inline", "flip-start", "flip-x", "flip-y", ...positionAreaValues] as const;
export const caretShapeValues = ["auto", "bar", "block", "underscore"] as const;
export const printColorAdjustValues = ["economy", "exact"] as const;
