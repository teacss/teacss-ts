import type { CustomShortcut } from "../types";

const anchorSupport = "@supports(position-area:top)";
// Firefox 159 misplaces an anchored tip whose direction differs from <html>'s,
// so a tip anchors only when its direction matches the page's.
const anchoredLtr = `@[:where(:root:dir(ltr))_&:where(:dir(ltr))]${anchorSupport}`;
const anchoredRtlPage = `@[:where(:root:dir(rtl))_&:where(:dir(rtl))]${anchorSupport}`;

function anchored(when: string, area: string, fallback: string): string[] {
  return [`pos:fixed${when}`, `position-anchor:--tooltip${when}`, `i:auto${when}`, `m:2${when}`, `translate:none${when}`, `position-area:${area}${when}`, `position-try:${fallback}${when}`];
}

export const tooltipShortcuts: CustomShortcut[] = [
  ["tooltip", ["d:inline-block", "pos:relative", `anchor-name:--tooltip${anchorSupport}`, `anchor-scope:--tooltip${anchorSupport}`]],
  ["tooltip-content", ["overlay-bounds", "label-1x", "text-balance", "font-weight:4x", "d:block", "pos:absolute", "z-index:50", "w:max", "max-w:[min(16rem,calc(100vw_-_2rem))]", "p-y:1", "p-x:2", "surface-tooltip", "white-space:normal"]],
  ["tooltip-content--top", ["i-b:[calc(100%_+_0.5rem)]", "i-t:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@[:where(:dir(rtl))]", ...anchored(anchoredLtr, "top", "flip-block"), ...anchored(anchoredRtlPage, "top", "flip-block")]],
  ["tooltip-content--bottom", ["i-t:[calc(100%_+_0.5rem)]", "i-b:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@[:where(:dir(rtl))]", ...anchored(anchoredLtr, "bottom", "flip-block"), ...anchored(anchoredRtlPage, "bottom", "flip-block")]],
  ["tooltip-content--inline-start", ["i-e:[calc(100%_+_0.5rem)]", "i-s:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", ...anchored(anchoredLtr, "left", "[flip-inline,_top,_bottom]"), ...anchored(anchoredRtlPage, "right", "[flip-inline,_top,_bottom]")]],
  ["tooltip-content--inline-end", ["i-s:[calc(100%_+_0.5rem)]", "i-e:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", ...anchored(anchoredLtr, "right", "[flip-inline,_top,_bottom]"), ...anchored(anchoredRtlPage, "left", "[flip-inline,_top,_bottom]")]],
  ["tooltip-content--motion", ["vis:hidden", "faded", "pointer-events:none", "shown@open", "transition:[opacity_150ms_ease-out,visibility_150ms_ease-out]", "transition:none@motion-reduce"]],
];
