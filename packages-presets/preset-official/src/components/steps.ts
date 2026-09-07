import type { CustomShortcut } from "../types";

export const stepsShortcuts: CustomShortcut[] = [
  ["step-group", ["plain-list", "d:inline-grid", "grid-auto-flow:column", "grid-auto-columns:[1fr]", "overflow-x:auto", "overflow-y:hidden"]],
  ["step-group--vertical", ["grid-auto-flow:row@[.step-group&]", "grid-auto-rows:[1fr]@[.step-group&]"]],
  ["step", ["pos:relative", "min-w:16", "text-align:center", "min-h:16@[:where(.step-group--vertical)>&]"]],
  [
    "step-row",
    [
      "d:grid",
      "h:100%",
      "place-items:center",
      "grid-rows:[2.5rem_1fr]",
      "grid-columns:[auto]",
      "grid-rows:[auto]@[:where(.step-group--vertical>.step)>&]",
      "grid-columns:[2.5rem_minmax(0,1fr)]@[:where(.step-group--vertical>.step)>&]",
      "justify-items:start@[:where(.step-group--vertical>.step)>&]",
      "gap:2@[:where(.step-group--vertical>.step)>&]",
    ],
  ],
  ["step-title", ["font-size:2x", "line-height:3x", "font-weight:6x"]],
  ["step-content", ["min-inline-size:0", "overflow-wrap:anywhere", "m:0@[:where(&)_>_:first-child]", "m-b:0@[:where(&)_>_:last-child]"]],
  ["step-marker", ["inline-centered", "pos:relative", "z-index:1", "grid-row:1", "grid-column:1", "place-self:center", "flex-shrink:0", "w:8", "h:8", "rd:50%", "border-width:1", "font-variant-numeric:tabular-nums"]],
  [
    "step-connector",
    [
      "grid-row:1",
      "grid-column:1",
      "pointer-events:none",
      "w:100%",
      "h:0",
      "m-s:-100%",
      "border-t-width:2",
      "d:none@[:where(.step:first-child>.step-row)>&]",
      "w:0@[:where(.step-group--vertical>.step>.step-row)>&]",
      "h:100%@[:where(.step-group--vertical>.step>.step-row)>&]",
      "m-s:0@[:where(.step-group--vertical>.step>.step-row)>&]",
      "place-self:center@[:where(.step-group--vertical>.step>.step-row)>&]",
      "translate:[0px_-50%]@[:where(.step-group--vertical>.step>.step-row)>&]",
      "border-t-width:0@[:where(.step-group--vertical>.step>.step-row)>&]",
      "border-s-width:2@[:where(.step-group--vertical>.step>.step-row)>&]",
    ],
  ],
];
