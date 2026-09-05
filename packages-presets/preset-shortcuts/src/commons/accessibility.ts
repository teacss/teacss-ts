import type { CustomShortcut } from "../types";

export const accessibilityShortcuts: CustomShortcut[] = [
  ["sr-only", ["pos:absolute", "w:1px", "h:1px", "p:0", "m:-1px", "overflow:hidden", "clip-path:[inset(50%)]", "white-space:nowrap", "border-width:0"]],
  ["sr-visible", ["pos:static", "w:auto", "h:auto", "p:0", "m:0", "overflow:visible", "clip-path:none", "white-space:normal"]],
  ["focus-proxy", ["outline-style:auto@[&:has(>:is(input,textarea,select):focus-visible)]", "outline-offset:2@[&:has(>:is(input,textarea,select):focus-visible)]"]],
];
