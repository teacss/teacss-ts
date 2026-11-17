import type { CustomShortcut } from "../types";

export const treeShortcuts: CustomShortcut[] = [
  ["tree", ["stack-column", "plain-list", "w:100%", "min-inline-size:0", "gap:0"]],
  ["tree-branch", ["stack-column", "plain-list", "gap:0", "min-inline-size:0", "m-s:2", "border-s-width:1", "p-s:3"]],
  ["tree-item", ["stack-column", "gap:0", "min-inline-size:0"]],
  ["tree-row", ["stack-row", "ali:center", "gap:2", "min-inline-size:0", "min-h:6", "rd:1x", "p-x:1.5", "p-y:0.5"]],
  ["tree-disclosure", ["collapse-folds", "min-inline-size:0"]],
  ["tree-summary", ["tree-row", "collapse-marker-reset", "look-ring@focus-visible", "cursor:pointer"]],
  ["tree-spacer", ["flex-shrink:0", "w:3.5"]],
  [
    "tree-chevron",
    [
      "flex-shrink:0",
      "w:3.5",
      "h:3.5",
      "pointer-events:none",
      "transition-transform@motion-safe",
      "rotate:180@[details:not([open])_>_summary.tree-summary_>_&:dir(rtl)]",
      "rotate:90@[details[open]_>_summary.tree-summary_>_&]",
      "rotate:180@[tr[aria-expanded=false]_.treegrid-toggle>&:dir(rtl)]",
      "rotate:90@[tr[aria-expanded=true]_.treegrid-toggle>&]",
    ],
  ],
  ["tree-icon", ["flex-shrink:0", "w:4", "h:4", "pointer-events:none"]],
  ["tree-label", ["content-wrap"]],
  [
    "treegrid-label",
    [
      "stack-row",
      "gap:1",
      "min-inline-size:0",
      "p-s:[calc(var(--spacing)*5*var(--teacss-official-tree-level,0))]",
      '$teacss-official-tree-level:[1]@[tr[aria-level="2"]_&]',
      '$teacss-official-tree-level:[2]@[tr[aria-level="3"]_&]',
      '$teacss-official-tree-level:[3]@[tr[aria-level="4"]_&]',
      '$teacss-official-tree-level:[4]@[tr[aria-level="5"]_&]',
      '$teacss-official-tree-level:[5]@[tr[aria-level="6"]_&]',
      '$teacss-official-tree-level:[6]@[tr[aria-level="7"]_&]',
      '$teacss-official-tree-level:[7]@[tr[aria-level="8"]_&]',
    ],
  ],
  ["treegrid-toggle", ["center-flex-inline", "flex-shrink:0", "size:5", "rd:1x", "cursor:pointer", "bg-color:neutral-400@hover@hover-hover", "look-ring-solid@[:where(&:focus-visible)]"]],
];
