import type { CustomShortcut } from "../types";

export const paginationShortcuts: CustomShortcut[] = [
  ["pagination", ["d:flex", "min-inline-size:0", "w:100%", "justify-content:center"]],
  ["pagination-list", ["plain-list", "stack-row", "max-w:100%", "min-inline-size:0", "flex-wrap:wrap", "justify-content:center", "gap:1"]],
  ["pagination-item", ["d:flex", "min-inline-size:0", "text-align:unset"]],
  ["pagination-link", ["center-flex-inline", "control-disabled", "text-label", "press-scale", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5", "rd:4x", "border-width:1", "font-variant-numeric:tabular-nums", "decoration-line:none", "white-space:nowrap", "cursor:pointer"]],
  ["pagination-ellipsis", ["center-flex-inline", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5"]],
  ["pagination-ellipsis-label", ["sr-only"]],
];
