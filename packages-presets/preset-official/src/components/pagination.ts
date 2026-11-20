import { controlInline, controlSize, nativeControlDisabled, responsiveControlText } from "../commons/control";
import type { CustomShortcut } from "../types";

export const paginationShortcuts: CustomShortcut[] = [
  ["pagination", ["d:flex", "min-inline-size:0", "w:100%", "juc:center"]],
  ["pagination-list", ["plain-list", "stack-row", "max-w:100%", "min-inline-size:0", "flex-wrap:wrap", "juc:center", "gap:1"]],
  ["pagination-item", ["d:flex", "min-inline-size:0", "text-align:unset"]],
  [
    "pagination-link",
    [
      "center-flex-inline",
      ...nativeControlDisabled,
      ...responsiveControlText,
      "font-weight:5x",
      "hoverable",
      "bg-color:neutral-400@active",
      "bg-color:primary-200@aria-[current=page]",
      "bg-color:primary-300@aria-[current=page]@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]",
      "bg-color:primary-300@aria-[current=page]@active",
      "border-color:transparent@aria-[current=page]",
      "text-color:neutral-950@aria-[current=page]",
      "decoration-line:underline@aria-[current=page]",
      ...controlSize("min-h", 9, 8),
      ...controlSize("min-w", 9, 8),
      controlInline("p-x", 2.5),
      "rd:2x",
      "border-width:1",
      "font-variant-numeric:tabular-nums",
      "decoration-line:none",
      "white-space:normal",
      "cursor:pointer",
      "ring-solid@[:where(&:focus-visible)]",
    ],
  ],
  ["pagination-ellipsis", ["center-flex-inline", "h:9", "min-w:9", "h:8@sm", "min-w:8@sm", "p-x:2.5"]],
  ["pagination-ellipsis-label", ["sr-only"]],
];
