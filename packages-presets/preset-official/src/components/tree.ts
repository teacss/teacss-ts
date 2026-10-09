import type { CustomShortcut } from "../types";

export const treeShortcuts: CustomShortcut[] = [
  ["tree", ["stack-column", "plain-list", "w:100%", "min-inline-size:0", "gap:0"]],
  ["tree-branch", ["stack-column", "plain-list", "gap:0", "min-inline-size:0", "m-s:2", "border-s-width:1", "p-s:3"]],
  ["tree-item", ["stack-column", "gap:0", "min-inline-size:0"]],
  ["tree-row", ["stack-row", "ali:center", "gap:2", "min-inline-size:0", "min-h:6", "rd:1x", "p-x:1.5", "p-y:0.5"]],
  ["tree-disclosure", ["collapse-folds", "min-inline-size:0"]],
  ["tree-summary", ["tree-row", "collapse-marker-reset", "look-ring@focus-visible", "cursor:pointer"]],
  ["tree-spacer", ["flex-shrink:0", "w:3.5"]],
  ["tree-chevron--open", ["rotate:90"]],
  ["tree-chevron", ["flex-shrink:0", "w:3.5", "h:3.5", "pointer-events:none", "transition-transform@motion-safe", "rotate:180@[details:not([open])_>_summary.tree-summary_>_&:dir(rtl)]", "tree-chevron--open@[details[open]_>_summary.tree-summary_>_&]"]],
  ["tree-icon", ["flex-shrink:0", "w:4", "h:4", "pointer-events:none"]],
  ["tree-label", ["content-wrap"]],
];
