import type { CustomShortcut } from "../types";

export const toolbarShortcuts: CustomShortcut[] = [
  [
    "toolbar",
    [
      "stack-row",
      "pos:relative",
      "min-inline-size:0",
      "gap:2",
      "p:1",
      "scroll-p:1",
      "surface-sunken",
      "rd:4x",
      "overflow-x:auto",
      "bg-color:primary-200@[&>[aria-pressed=true]]",
      "bg-color:primary-300@[&>[aria-pressed=true]:hover:where(:not(:disabled,[aria-disabled=true]))]@hover-hover",
      "text-color:neutral-950@[&>[aria-pressed=true]]",
      "decoration-line:underline@[&>[aria-pressed=true]]",
      "inset-shadow-outline-width:2@[&>[aria-pressed=true]]",
      "border-color:Highlight@forced-colors@[&>[aria-pressed=true]]",
    ],
  ],
  [
    "toolbar-group",
    [
      "stack-row",
      "flex-shrink:0",
      "gap:1",
      "bg-color:primary-200@[&>[aria-pressed=true]]",
      "bg-color:primary-300@[&>[aria-pressed=true]:hover:where(:not(:disabled,[aria-disabled=true]))]@hover-hover",
      "text-color:neutral-950@[&>[aria-pressed=true]]",
      "decoration-line:underline@[&>[aria-pressed=true]]",
      "inset-shadow-outline-width:2@[&>[aria-pressed=true]]",
      "border-color:Highlight@forced-colors@[&>[aria-pressed=true]]",
    ],
  ],
  ["toolbar--wrap", ["flex-wrap:wrap", "flex-wrap:wrap@[&>.toolbar-group]", "flex-shrink:1@[&>.toolbar-group]", "min-inline-size:0@[&>.toolbar-group]", "overflow-wrap:anywhere@[&>.toolbar-group>.btn]"]],
  ["toolbar--vertical", ["flex-direction:column@[.toolbar&]", "ali:stretch@[.toolbar&]", "overflow-x:visible@[.toolbar&]", "border-s-width:0@[:where(&)>.toolbar-separator]", "border-u-width:1@[:where(&)>.toolbar-separator]", "m-y:0@[:where(&)>.toolbar-separator]", "m-x:1.5@[:where(&)>.toolbar-separator]"]],
  ["toolbar-separator", ["flex-shrink:0", "flex-grow:0", "flex-basis:px", "als:stretch", "pointer-events:none", "border-width:0@[:where(&)]", "border-s-width:1@[:where(&)]", "border-color:neutral-500", "m-y:1.5@[:where(&)]"]],
];
