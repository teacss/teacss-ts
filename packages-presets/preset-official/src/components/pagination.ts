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
      "bg-color:neutral-150@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      "bg-color:neutral-300@active",
      "bg-color:primary-200@aria-[current=page]",
      "bg-color:primary-300@aria-[current=page]@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      "bg-color:primary-300@aria-[current=page]@active@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      "text-color:neutral-950@aria-[current=page]",
      "forced-color-adjust:none@forced-colors@aria-[current=page]",
      "bg-color:Highlight@forced-colors@aria-[current=page]",
      "text-color:HighlightText@forced-colors@aria-[current=page]",
      "border-color:Highlight@forced-colors@aria-[current=page]",
      "outline-color:CanvasText@forced-colors@aria-[current=page]",
      ...controlSize("min-h", 9, 8),
      ...controlSize("min-w", 9, 8),
      controlInline("p-x", 2.5),
      "rd:3x",
      "border-width:1",
      "border-color:transparent",
      "font-variant-numeric:tabular-nums",
      "decoration-line:none",
      "white-space:normal",
      "cursor:pointer",
      "ring-solid@[:where(&:focus-visible)]",
    ],
  ],
  [
    "pagination-ellipsis",
    ["center-flex-inline", "h:[var(--teacss-official-control-size,calc(var(--spacing)*9))]", "min-w:[var(--teacss-official-control-size,calc(var(--spacing)*9))]", "h:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm", "min-w:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm", "p-x:2.5"],
  ],
  ["pagination-ellipsis-label", ["sr-only"]],
];
