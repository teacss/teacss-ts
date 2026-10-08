import type { CustomShortcut } from "../types";

export const emptyShortcuts: CustomShortcut[] = [
  ["empty", ["stack-column", "text-balance", "ali:center", "juc:center", "min-inline-size:0", "flex:1", "gap:6", "p-x:6", "p-y:12", "p-y:20@md", "text-align:center"]],
  ["empty-header", ["stack-column", "ali:center", "max-w:24rem", "gap:1", "text-align:center"]],
  ["empty-media", ["center-flex", "pos:relative", "flex-shrink:0"]],
  ["empty-title", ["heading-inherit", "m:0", "font-size:5x", "line-height:5x", "font-size:4x@sm", "line-height:4x@sm", "font-weight:6x"]],
  ["empty-description", ["text-description", "text-pretty"]],
  ["empty-content", ["stack-column", "text-body", "ali:center", "w:100%", "min-inline-size:0", "max-w:24rem", "gap:4"]],
];
