import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const calendarShortcuts: CustomShortcut[] = [
  ["calendar", [elementDisplay("inline-flex"), "flex-direction:column", "gap:3", "p:3", "rd:6x", "border-width:1"]],
  ["calendar-header", ["hstack", "justify-content:space-between", "gap:2"]],
  ["calendar-grid", ["border-collapse:collapse", "table-layout:fixed"]],
  ["calendar-weekday", ["text-caption", "w:9", "h:8", "w:8@sm", "h:7@sm", "p:0", "font-weight:5x", "text-align:center"]],
  ["calendar-cell", ["p:0", "text-align:center"]],
  ["calendar-day", ["reset-button@[:where(&)]", "inline-centered", "focus-ring", "field-disabled", "text-dense", "w:9", "h:9", "w:8@sm", "h:8@sm", "p:0", "rd:4x", "border-width:1", "font-variant-numeric:tabular-nums", "cursor:pointer"]],
];
