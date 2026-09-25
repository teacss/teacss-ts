import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const paginationShortcuts: CustomShortcut[] = [
  ["pagination", [elementDisplay("flex"), "min-inline-size:0", "w:100%", "justify-content:center"]],
  ["pagination-list", ["plain-list", "hstack", "max-w:100%", "min-inline-size:0", "flex-wrap:wrap", "justify-content:center", "gap:1"]],
  ["pagination-item", [elementDisplay("flex"), "min-inline-size:0", "text-align:unset"]],
  ["pagination-link", ["inline-centered", "control-disabled", "text-label", "press-scale", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5", "rd:4x", "border-width:1", "font-variant-numeric:tabular-nums", "decoration-line:none", "white-space:nowrap", "cursor:pointer"]],
  ["pagination-ellipsis", ["inline-centered", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5"]],
  ["pagination-ellipsis-label", ["sr-only"]],
];
