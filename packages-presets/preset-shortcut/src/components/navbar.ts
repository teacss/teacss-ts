import type { CustomShortcut } from "../types";

export const navbarShortcuts: CustomShortcut[] = [
  ["navbar", ["hstack", "pos:relative", "w:100%", "min-h:15", "min-h:14@sm", "gap:2.5", "p-x:4", "p-y:3", "p-x:6@md"]],
  ["navbar-brand", ["hstack", "gap:2", "press-scale", "text-control", "h:9", "h:8@sm", "rd:3x", "p-x:1.5", "font-weight:6x", "decoration-line:none"]],
  ["navbar-start", ["inline-hstack", "justify-content:start", "w:50%", "min-inline-size:0"]],
  ["navbar-center", ["inline-hstack", "flex-shrink:0", "min-inline-size:0"]],
  ["navbar-end", ["inline-hstack", "justify-content:end", "w:50%", "min-inline-size:0"]],
];
