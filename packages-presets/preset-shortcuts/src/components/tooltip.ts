import type { CustomShortcut } from "../types";

export const tooltipShortcuts: CustomShortcut[] = [
  ["tooltip", ["d:inline-block", "pos:relative"]],
  [
    "tooltip-content",
    ["text-caption", "text-balance", "font-weight:4x", "d:block", "d:none@[[hidden]]", "pos:absolute", "z-index:2", "w:max", "max-w:[min(16rem,calc(100vw_-_2rem))]", "max-h:[calc(100dvh_-_2rem)]", "overflow:auto", "overscroll-behavior:contain", "p-y:1", "p-x:2", "rd:4x", "border-width:1", "white-space:normal"],
  ],
  ["tooltip-content--top", ["i-b:[calc(100%_+_0.5rem)]", "i-t:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@rtl"]],
  ["tooltip-content--bottom", ["i-t:[calc(100%_+_0.5rem)]", "i-b:auto", "i-s:50%", "i-e:auto", "translate-x:-50%", "translate-y:[0]", "translate-x:50%@rtl"]],
  ["tooltip-content--inline-start", ["i-e:[calc(100%_+_0.5rem)]", "i-s:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", "translate-x:[0]@rtl"]],
  ["tooltip-content--inline-end", ["i-s:[calc(100%_+_0.5rem)]", "i-e:auto", "i-t:50%", "i-b:auto", "translate-y:-50%", "translate-x:[0]", "translate-x:[0]@rtl"]],
  [
    "tooltip-content--motion",
    ["vis:hidden", "opacity:0", "pointer-events:none", "vis:visible@open", "opacity:100@open", "pointer-events:auto@open", "vis:visible@[[data-open]]", "opacity:100@[[data-open]]", "pointer-events:auto@[[data-open]]", "transition:[opacity_150ms_ease-out,visibility_150ms_ease-out]", "transition:none@motion-reduce"],
  ],
];
