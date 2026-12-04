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
      "drop-shadow:4x@[:where(&)>:not(.toast-list)]",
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
  ["toast-list", ["plain-list", "stack-column", "gap:3", "w:100%", "max-w:[min(22.5rem,calc(100vw_-_2rem))]", "max-h:[calc(100dvh_-_4rem)]", "overflow-y:auto", "overscroll-behavior:contain", "pointer-events:auto", "drop-shadow:4x"]],
  // Toasts have no native open state: the consumer attaches toast--shown and the
  // start/end looks to its own trigger (`toast--shown@data-open`).
  ["toast--shown", ["vis:visible", "opacity:100", "translate:none", "pointer-events:auto"]],
  ["toast-motion", ["vis:hidden", "faded-down", "pointer-events:none", "transition:[opacity_150ms_ease-out,translate_150ms_ease-out,visibility_150ms_ease-out]", "transition:none@motion-reduce"]],
];
