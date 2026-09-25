import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const meterShortcuts: CustomShortcut[] = [
  ["meter", ["vstack", "gap:2", "w:100%"]],
  ["meter-header", ["hstack", "justify-content:space-between", "gap:2"]],
  ["meter-value", ["text-control", "font-variant-numeric:tabular-nums"]],
  ["meter-track", [elementDisplay("block"), "w:100%", "h:2", "overflow:hidden", "rd:9999px"]],
  ["meter-indicator", [elementDisplay("block"), "h:100%", "max-w:100%", "rd:9999px", "transition-property:[width]", "transition-duration:500", "transition:none@motion-reduce"]],
];
