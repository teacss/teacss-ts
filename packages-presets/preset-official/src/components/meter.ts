import type { CustomShortcut } from "../types";

export const meterShortcuts: CustomShortcut[] = [
  ["meter", ["stack-column", "gap:2", "w:100%"]],
  ["meter-header", ["stack-row", "justify-content:space-between", "gap:2"]],
  ["meter-value", ["text-control", "font-variant-numeric:tabular-nums"]],
  ["meter-track", ["d:block", "w:100%", "h:2", "overflow:hidden", "rd:9999px"]],
  ["meter-indicator", ["d:block", "h:100%", "max-w:100%", "rd:9999px", "transition-property:[width]", "transition-duration:500", "transition:none@motion-reduce"]],
];
