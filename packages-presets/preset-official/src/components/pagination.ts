import { nativeControlDisabled, nativePressScale } from "../commons/control";
import type { CustomShortcut } from "../types";

export const paginationShortcuts: CustomShortcut[] = [
  ["pagination", ["d:flex", "min-inline-size:0", "w:100%", "juc:center"]],
  ["pagination-list", ["plain-list", "stack-row", "max-w:100%", "min-inline-size:0", "flex-wrap:wrap", "juc:center", "gap:1"]],
  ["pagination-item", ["d:flex", "min-inline-size:0", "text-align:unset"]],
  ["pagination-link", ["center-flex-inline", ...nativeControlDisabled, "text-label", ...nativePressScale, "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5", "rd:2x", "border-width:1", "font-variant-numeric:tabular-nums", "decoration-line:none", "white-space:nowrap", "cursor:pointer"]],
  ["pagination-link--compact", ["h:6", "h:6@sm", "min-w:6", "min-w:6@sm", "p-x:1.5", "font-size:2x", "line-height:2x"]],
  ["pagination-ellipsis", ["center-flex-inline", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5"]],
  ["pagination-ellipsis-label", ["sr-only"]],
];
