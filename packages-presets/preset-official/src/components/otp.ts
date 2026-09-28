import type { CustomShortcut } from "../types";

export const otpShortcuts: CustomShortcut[] = [
  ["otp", ["stack-row-inline", "pos:relative", "max-w:100%", "gap:2", "direction:ltr"]],
  ["otp-slot", ["center-flex-inline", "box-sizing:border-box", "flex-shrink:0", "pos:relative", "w:9", "h:9", "w:8@sm", "h:8@sm", "rd:4x", "border-width:1", "font-size:4x", "font-size:3x@sm", "line-height:3x", "text-align:center", "font-variant-numeric:tabular-nums", "z-index:1@data-active"]],
  ["otp-separator", ["center-flex-inline", "flex-shrink:0", "w:4", "h:9", "h:8@sm"]],
];
