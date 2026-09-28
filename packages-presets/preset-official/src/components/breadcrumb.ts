import type { CustomShortcut } from "../types";

export const breadcrumbShortcuts: CustomShortcut[] = [
  ["breadcrumb", ["min-inline-size:0", "max-w:100%"]],
  ["breadcrumb-list", ["plain-list", "stack-row", "flex-wrap:wrap", "gap:1.5", "gap:2.5@sm", "font-size:2x", "line-height:3x", "overflow-wrap:anywhere", "min-h:min"]],
  [
    "breadcrumb-item",
    [
      "stack-row",
      "min-inline-size:0",
      "gap:1.5",
      "gap:2.5@sm",
      "content:empty@::after",
      "d:block@::after",
      "flex-shrink:0@::after",
      "w:1.5@::after",
      "h:1.5@::after",
      "border-style:solid@::after",
      "border-width:0@::after",
      "border-t-width:1.5@::after",
      "border-e-width:1.5@::after",
      "rotate:45@::after",
      "rotate:-45@[:where(:dir(rtl))]@::after",
      "d:none@[:where(:not(:has(~.breadcrumb-item:not([hidden]))))]@::after",
    ],
  ],
  ["breadcrumb-link", ["center-flex-inline", "gap:2", "min-inline-size:0", "rd:1x", "cursor:pointer", "decoration-line:none", "underline-offset:4", "decoration-line:underline@hover", "decoration-line:none@aria-[current=page]", "font-weight:5x@aria-[current=page]"]],
  ["breadcrumb-current", ["font-weight:5x", "overflow-wrap:anywhere"]],
];
