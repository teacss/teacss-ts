import type { CustomShortcut } from "../types";

export const stepsShortcuts: CustomShortcut[] = [
  ["steps", ["plain-list", "d:inline-grid", "grid-auto-flow:column", "grid-auto-columns:[1fr]", "overflow-x:auto", "overflow-y:hidden"]],
  ["steps--c", ["grid-auto-flow:row@[.steps&]", "grid-auto-rows:[1fr]@[.steps&]"]],
  ["step", ["pos:relative", "min-w:16", "text-align:center", "min-h:16@[.steps--c_&]"]],
  ["step-row", ["d:grid", "h:100%", "place-items:center", "grid-rows:[2.5rem_1fr]", "grid-columns:[auto]", "grid-rows:[auto]@[.steps--c_&]", "grid-columns:[2.5rem_minmax(0,1fr)]@[.steps--c_&]", "justify-items:start@[.steps--c_&]", "gap:2@[.steps--c_&]"]],
  ["step-title", ["font-size:2x", "line-height:3x", "font-weight:6x"]],
  ["step-content", ["min-inline-size:0", "m:0@[:where(&)_>_:first-child]", "m-b:0@[:where(&)_>_:last-child]"]],
  ["step-marker", ["inline-centered", "pos:relative", "z-index:1", "grid-row:1", "grid-column:1", "place-self:center", "flex-shrink:0", "user-select:none", "w:8", "h:8", "rd:50%", "border-width:1", "font-variant-numeric:tabular-nums"]],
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
      "d:none@[.step:first-child_&]",
      "w:0@[.steps--c_&]",
      "h:100%@[.steps--c_&]",
      "m-s:50%@[.steps--c_&]",
      "translate:[-50%_-50%]@[.steps--c_&]",
      "translate:[50%_-50%]@[[dir=rtl]_.steps--c_&]",
      "border-t-width:0@[.steps--c_&]",
      "border-s-width:2@[.steps--c_&]",
    ],
  ],
];
