import type { CustomShortcut } from "../types";

export const modalShortcuts: CustomShortcut[] = [
  ["modal", ["d:grid", "d:none@[dialog&:not([open])]", "grid-columns:[minmax(0,1fr)]", "overflow-wrap:anywhere", "fill-fixed", "m:auto", "w:[calc(100%_-_2rem)]", "max-w:3c", "max-h:[calc(100dvh_-_2rem)]", "gap:8", "overflow-y:auto", "overscroll-behavior:contain", "material-dialog", "rd:4x", "p:4", "p:8@sm"]],
  ["modal-header", ["d:grid", "gap:2", "text-align:start"]],
  ["modal-title", ["heading-inherit", "m:0", "font-size:5x", "line-height:5x", "font-size:4x@sm", "line-height:4x@sm", "font-weight:6x"]],
  ["modal-body", ["stack-column", "gap:3", "min-inline-size:0"]],
  ["modal-footer", ["stack-column", "flex-wrap:wrap", "ali:stretch", "gap:2", "pos:sticky", "z-index:2", "bg-color:neutral-100", "i-n:-4", "m-n:-4", "p-n:4", "i-n:-8@sm", "m-n:-8@sm", "p-n:8@sm", "flex-direction:row@sm", "juc:end@sm", "ali:center@sm"]],
  ["modal--backdrop-motion", ["look-faded@::backdrop", "opacity:100@open@::backdrop", "look-faded@open@starting@::backdrop", "transition:[opacity_150ms_ease-out]@::backdrop", "transition:none@motion-reduce@::backdrop"]],
  ["modal--motion", ["look-faded-down", "opacity:100@open", "translate:none@open", "look-faded-down@open@starting", "transition-overlay", "transition-duration:150@open", "transition:none@[[hidden]]"]],
];
