import type { CustomShortcut } from "../types";

const anchorSupport = "@supports(position-area:top)";
const anchoredLtr = `@[&:where(:dir(ltr))]${anchorSupport}`;

function anchored(area: string, fallback: string): string[] {
  return [`pos:fixed${anchoredLtr}`, `position-anchor:--tooltip${anchoredLtr}`, `i:auto${anchoredLtr}`, `m:2${anchoredLtr}`, `translate:none${anchoredLtr}`, `position-area:${area}${anchoredLtr}`, `position-try:${fallback}${anchoredLtr}`];
}

export const tooltipShortcuts: CustomShortcut[] = [
  ["tooltip", ["d:inline-block", "pos:relative", `anchor-name:--tooltip${anchorSupport}`, `anchor-scope:--tooltip${anchorSupport}`]],
  ["tooltip-content", ["overlay-bounds", "label-1x", "text-balance", "font-weight:4x", "d:block", "pos:absolute", "z-index:50", "w:max", "max-w:[min(16rem,calc(100vw_-_2rem))]", "p-y:1", "p-x:2", "surface-tooltip", "white-space:normal"]],
  ["tooltip-content--top", ["i-b:[calc(100%_+_0.5rem)]", "i-t:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@[:where(:dir(rtl))]", ...anchored("top", "flip-block")]],
  ["tooltip-content--bottom", ["i-t:[calc(100%_+_0.5rem)]", "i-b:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@[:where(:dir(rtl))]", ...anchored("bottom", "flip-block")]],
  ["tooltip-content--inline-start", ["i-e:[calc(100%_+_0.5rem)]", "i-s:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", ...anchored("left", "[flip-inline,_top,_bottom]")]],
  ["tooltip-content--inline-end", ["i-s:[calc(100%_+_0.5rem)]", "i-e:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", ...anchored("right", "[flip-inline,_top,_bottom]")]],
  ["tooltip-content--motion", ["vis:hidden", "faded", "pointer-events:none", "shown@open", "transition:[opacity_150ms_ease-out,visibility_150ms_ease-out]", "transition:none@motion-reduce"]],
];
