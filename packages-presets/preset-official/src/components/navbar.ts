import type { CustomShortcut } from "../types";

export const navbarShortcuts: CustomShortcut[] = [
  ["navbar", ["stack-row", "pos:relative", "w:100%", "min-h:15", "min-h:14@sm", "gap:2.5", "p-x:4", "p-y:3", "p-x:6@md"]],
  ["navbar-brand", ["stack-row", "gap:2", "hoverable", "ring-solid@[:where(&:focus-visible)]", "bg-color:neutral-400@active", "label-2x", "min-h:9", "min-h:8@sm", "rd:3x", "p-x:1.5", "font-weight:6x", "decoration-line:none"]],
  ["navbar-start", ["stack-row-inline", "juc:start", "w:50%", "min-inline-size:0"]],
  ["navbar-center", ["stack-row-inline", "flex-shrink:0", "min-inline-size:0"]],
  ["navbar-end", ["stack-row-inline", "juc:end", "w:50%", "min-inline-size:0"]],
];
