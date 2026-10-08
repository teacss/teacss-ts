import type { CustomShortcut } from "../types";

export const footerShortcuts: CustomShortcut[] = [
  ["footer", ["d:grid", "w:100%", "grid-auto-flow:row", "pli:start", "gap-row:10", "gap-column:4", "d:grid@[:where(&)_>_:not(script,style,template)]", "pli:start@[:where(&)_>_:not(script,style,template)]", "gap:2@[:where(&)_>_:not(script,style,template)]"]],
  ["footer--center", ["text-align:center@[&:not(:root)]", "pli:center@[&:not(:root)]", "pli:center@[&:not(:root)_>_:not(script,style,template)]"]],
  ["footer-title", ["text-balance", "m:0", "max-w:100%", "font-size:3x", "line-height:3x", "font-weight:5x"]],
];
