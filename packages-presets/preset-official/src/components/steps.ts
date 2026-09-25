import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const stepsShortcuts: CustomShortcut[] = [
  ["step-group", ["plain-list", elementDisplay("inline-grid"), "grid-auto-flow:column", "grid-auto-columns:[1fr]", "overflow-x:auto", "overflow-y:hidden"]],
  [
    "step-group--vertical",
    [
      "grid-auto-flow:row@[.step-group&]",
      "grid-auto-rows:[1fr]@[.step-group&]",
      "min-h:16@[:where(&)>.step]",
      "grid-rows:[auto]@[:where(&)>:where(.step)>.step-row]",
      "grid-columns:[2.5rem_minmax(0,1fr)]@[:where(&)>:where(.step)>.step-row]",
      "justify-items:start@[:where(&)>:where(.step)>.step-row]",
      "gap:2@[:where(&)>:where(.step)>.step-row]",
      "w:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "h:100%@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "m-s:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "place-self:center@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "translate:[0px_-50%]@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "border-t-width:0@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
      "border-s-width:2@[:where(&)>:where(.step)>:where(.step-row)>.step-connector]",
    ],
  ],
  ["step", ["pos:relative", "min-w:16", "text-align:center"]],
  ["step-row", [elementDisplay("grid"), "h:100%", "place-items:center@[:where(&)]", "grid-rows:[2.5rem_1fr]@[:where(&)]", "grid-columns:[auto]@[:where(&)]"]],
  ["step-title", ["font-size:2x", "line-height:3x", "font-weight:6x"]],
  ["step-content", ["min-inline-size:0", "overflow-wrap:anywhere", "m:0@[:where(&)_>_:first-child]", "m-b:0@[:where(&)_>_:last-child]"]],
  ["step-marker", ["inline-centered", "pos:relative", "z-index:1", "grid-row:1", "grid-column:1", "place-self:center", "flex-shrink:0", "w:8", "h:8", "rd:50%", "border-width:1", "font-variant-numeric:tabular-nums"]],
  ["step-connector", ["grid-row:1", "grid-column:1", "pointer-events:none", "w:100%@[:where(&)]", "h:0@[:where(&)]", "m-s:-100%@[:where(&)]", "border-t-width:2@[:where(&)]", elementDisplay("none", "@[:where(.step:first-child>.step-row)>&]")]],
];
