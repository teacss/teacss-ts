import { nativeFieldDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const calendarShortcuts: CustomShortcut[] = [
  ["calendar", ["d:inline-flex", "flex-direction:column", "gap:3", "p:3", "surface-card"]],
  ["calendar-header", ["stack-row", "juc:space-between", "gap:2"]],
  ["calendar-grid", ["border-collapse:collapse", "table-layout:fixed"]],
  ["calendar-weekday", ["text-caption", "w:9", "h:8", "w:8@sm", "h:7@sm", "p:0", "font-weight:5x", "text-align:center"]],
  ["calendar-cell", ["p:0", "text-align:center"]],
  ["calendar-day", ["reset-button@[:where(&)]", "center-flex-inline", "look-ring@focus-visible", ...nativeFieldDisabled, "text-dense", "w:9", "h:9", "w:8@sm", "h:8@sm", "p:0", "rd:2x", "border-width:1", "font-variant-numeric:tabular-nums", "cursor:pointer"]],
];
