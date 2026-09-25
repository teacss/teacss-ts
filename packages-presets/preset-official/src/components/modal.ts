import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const modalShortcuts: CustomShortcut[] = [
  [
    "modal",
    [
      elementDisplay("none"),
      elementDisplay("grid", "@open"),
      "grid-columns:[minmax(0,1fr)]",
      "overflow-wrap:anywhere",
      "pos:fixed",
      "i:0",
      "m:auto",
      "w:[calc(100%_-_2rem)]",
      "max-w:3c",
      "max-h:[calc(100dvh_-_2rem)]",
      "gap:8",
      "overflow-y:auto",
      "overscroll-behavior:contain",
      "rd:6x",
      "border-width:1",
      "p:4",
      "p:8@sm",
    ],
  ],
  ["modal-header", [elementDisplay("grid"), "gap:2", "text-align:start"]],
  ["modal-title", ["heading-inherit", "m:0", "font-size:5x", "line-height:5x", "font-size:4x@sm", "line-height:4x@sm", "font-weight:6x"]],
  ["modal-body", ["vstack", "gap:3", "min-inline-size:0"]],
  ["modal-footer", ["vstack", "flex-wrap:wrap", "align-items:stretch", "gap:2", "pos:sticky", "i-n:-4", "m-n:-4", "p-n:4", "i-n:-8@sm", "m-n:-8@sm", "p-n:8@sm", "flex-direction:row@sm", "justify-content:end@sm", "align-items:center@sm"]],
  ["modal--backdrop-motion", ["opacity:0@::backdrop", "opacity:100@open@::backdrop", "opacity:0@open@starting@::backdrop", "transition:[opacity_150ms_ease-out]@::backdrop", "transition:none@motion-reduce@::backdrop"]],
  [
    "modal--motion",
    [
      "opacity:0",
      "translate-y:2",
      "opacity:100@open",
      "translate:none@open",
      "opacity:0@open@starting",
      "translate-y:2@open@starting",
      "transition:[opacity_150ms_ease-out,translate_150ms_ease-out,display_150ms_allow-discrete,overlay_150ms_allow-discrete]",
      "transition-duration:200@open",
      "transition:none@motion-reduce",
      "transition:none@[[hidden]]",
    ],
  ],
];
