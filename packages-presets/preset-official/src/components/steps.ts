import type { CustomShortcut } from "../types";

export const stepsShortcuts: CustomShortcut[] = [
  ["step-group", ["plain-list", "d:inline-grid", "max-w:100%", "grid-auto-flow:column", "grid-auto-columns:[1fr]", "overflow-x:auto", "overflow-y:hidden"]],
  [
    "step-group--vertical",
    [
      "grid-auto-flow:row@[.step-group&]",
      "grid-auto-rows:[1fr]@[.step-group&]",
      "text-align:start@[:where(&)>.step]",
      "min-h:16@[:where(&)>.step]",
      "grid-rows:[auto]@[:where(&)>:where(.step)>.step-row]",
      "grid-columns:[2.5rem_minmax(0,1fr)]@[:where(&)>:where(.step)>.step-row]",
      "jui:start@[:where(&)>:where(.step)>.step-row]",
      "gap:2@[:where(&)>:where(.step)>.step-row]",
      "w:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "h:100%@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "m-s:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "pls:center@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "translate:[0px_-50%]@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "border-t-width:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "border-s-width:2@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
    ],
  ],
  ["step", ["pos:relative", "min-w:16", "text-align:center"]],
  ["step-row", ["d:grid", "h:100%", "pli:center@[:where(&)]", "grid-rows:[2.5rem_1fr]@[:where(&)]", "grid-columns:[auto]@[:where(&)]"]],
  ["step-title", ["label-2x", "font-weight:6x"]],
  ["step-content", ["content-wrap", "m:0@[:where(&)_>_:first-child]", "m-b:0@[:where(&)_>_:last-child]"]],
  ["step-marker", ["center-flex-inline", "pos:relative", "z-index:1", "grid-row:1", "grid-column:1", "pls:center", "flex-shrink:0", "w:8", "h:8", "rd:50%", "border-width:1", "border-color:neutral-500", "font-variant-numeric:tabular-nums"]],
  ["step-connector", ["grid-row:1", "grid-column:1", "pointer-events:none", "w:100%@[:where(&)]", "h:0@[:where(&)]", "m-s:-100%@[:where(&)]", "border-t-width:2@[:where(&)]", "border-color:neutral-500", "d:none@[:where(.step:first-child>.step-row)>&]"]],
];
