import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const statShortcuts: CustomShortcut[] = [
  ["stat-group", [elementDisplay("inline-grid"), "grid-auto-flow:column", "grid-auto-columns:[minmax(max-content,1fr)]", "pos:relative", "overflow-x:auto", "rd:6x", "border-width:1"]],
  ["stat-group--vertical", ["grid-auto-flow:row@[.stat-group&]", "overflow-y:auto@[.stat-group&]"]],
  ["stat-group--horizontal", ["grid-auto-flow:column@[.stat-group&]", "overflow-x:auto@[.stat-group&]"]],
  ["stat", [elementDisplay("inline-grid"), "w:100%", "min-inline-size:0", "grid-columns:[1fr]", "gap-column:4", "p-y:4", "p-x:6"]],
  ["stat-title", ["text-caption", "white-space:nowrap", "grid-column-start:1"]],
  ["stat-value", ["font-size:8x", "line-height:8x", "font-size:7x@sm", "line-height:7x@sm", "font-weight:6x", "font-variant-numeric:tabular-nums", "white-space:nowrap", "grid-column-start:1"]],
  ["stat-desc", ["stat-title"]],
  ["stat-figure", ["grid-row:[1/span_3]", "grid-column-start:2", "place-self:[center_end]"]],
  ["stat-actions", ["hstack", "gap:2", "grid-column-start:1", "white-space:nowrap"]],
];
