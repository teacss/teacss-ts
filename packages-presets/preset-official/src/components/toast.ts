import type { CustomShortcut } from "../types";

export const toastShortcuts: CustomShortcut[] = [
  [
    "toast",
    [
      "pos:fixed",
      "stack-column",
      "gap:2",
      "i-s:4",
      "i-e:4",
      "z-index:50",
      "pointer-events:none",
      "pointer-events:auto@[&>*]",
      "m:0@[:where(&)]",
      "p:0@[:where(&)]",
      "w:auto@[:where(&)]",
      "border-width:0@[:where(&)]",
      "overflow:visible@[:where(&)]",
      "ali:end@[:where(&)]",
      "i-t:auto@[:where(&)]",
      "i-b:[max(1rem,env(safe-area-inset-bottom))]@[:where(&)]",
    ],
  ],
  ["toast-list", ["plain-list", "stack-column", "gap:3", "w:100%", "max-w:[min(22.5rem,calc(100vw_-_2rem))]", "max-h:[calc(100dvh_-_4rem)]", "overflow-y:auto", "overscroll-behavior:contain", "pointer-events:auto"]],
  [
    "toast-motion",
    [
      "vis:hidden",
      "look-faded-down",
      "pointer-events:none",
      "vis:visible@data-[state=open]",
      "opacity:100@data-[state=open]",
      "translate:none@data-[state=open]",
      "pointer-events:auto@data-[state=open]",
      "look-faded-down@data-[state=open]@starting",
      "transition:[opacity_150ms_ease-out,translate_150ms_ease-out,visibility_150ms_ease-out]",
      "transition:none@motion-reduce",
    ],
  ],
  ["toast--top", ["i-t:[max(1rem,env(safe-area-inset-top))]", "i-b:auto"]],
  ["toast--middle", ["i-t:0", "i-b:0", "juc:center"]],
  ["toast--bottom", ["i-t:auto", "i-b:[max(1rem,env(safe-area-inset-bottom))]"]],
];
