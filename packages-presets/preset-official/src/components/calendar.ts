import { nativeFieldDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const calendarShortcuts: CustomShortcut[] = [
  ["calendar", ["d:inline-flex", "flex-direction:column", "gap:3", "p:3", "surface-panel"]],
  ["calendar-header", ["stack-row", "juc:space-between", "gap:2"]],
  ["calendar-grid", ["border-collapse:collapse", "table-layout:fixed"]],
  ["calendar-weekday", ["label-1x", "w:9", "h:8", "w:8@sm", "h:7@sm", "p:0", "font-weight:5x", "text-align:center"]],
  ["calendar-cell", ["p:0", "text-align:center"]],
  [
    "calendar-day",
    [
      "reset-button@[:where(&)]",
      "center-flex-inline",
      "ring-solid@[:where(&:focus-visible)]",
      "bg-color:neutral-150@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      ...nativeFieldDisabled,
      "label-1x",
      "w:9",
      "h:9",
      "w:8@sm",
      "h:8@sm",
      "p:0",
      "rd:3x",
      "border-width:1",
      "border-color:transparent",
      "bg-color:primary-200@aria-pressed",
      "bg-color:primary-300@aria-pressed@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      "text-color:neutral-950@aria-pressed",
      "border-color:current@aria-pressed",
      "border-color:Highlight@forced-colors@aria-pressed",
      "decoration-line:underline@aria-pressed@forced-colors",
      "font-variant-numeric:tabular-nums",
      "cursor:pointer",
    ],
  ],
];
