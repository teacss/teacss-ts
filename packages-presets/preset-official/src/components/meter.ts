import type { CustomShortcut } from "../types";

export const meterShortcuts: CustomShortcut[] = [
  ["meter", ["stack-column", "gap:2", "w:100%"]],
  ["meter-header", ["stack-row", "juc:space-between", "gap:2"]],
  ["meter-value", ["label-2x", "font-variant-numeric:tabular-nums"]],
  ["meter-track", ["d:block", "w:100%", "h:2", "overflow:hidden", "rd:9999px", "bg-color:neutral-500@[:where(&)]", "border-width:1@forced-colors"]],
  ["meter-indicator", ["d:block", "h:100%", "max-w:100%", "rd:9999px", "bg-color:current@[:where(&)]", "bg-color:CanvasText@forced-colors@[.meter-track>&]", "transition-property:[width]", "transition-duration:300", "transition-timing:ease-out", "transition:none@motion-reduce"]],
];
