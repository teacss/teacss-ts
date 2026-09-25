import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const footerShortcuts: CustomShortcut[] = [
  ["footer", [elementDisplay("grid"), "w:100%", "grid-auto-flow:row", "place-items:start", "gap-row:10", "gap-column:4", elementDisplay("grid", "@[:where(&)_>_:not(script,style,template)]"), "place-items:start@[:where(&)_>_:not(script,style,template)]", "gap:2@[:where(&)_>_:not(script,style,template)]"]],
  ["footer--center", ["text-align:center@[&:not(:root)]", "place-items:center@[&:not(:root)]", "place-items:center@[&:not(:root)_>_:not(script,style,template)]"]],
  ["footer-title", ["text-balance", "m:0", "max-w:100%", "font-size:3x", "line-height:3x", "font-weight:5x"]],
];
