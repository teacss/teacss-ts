import type { CustomShortcut } from "../types";

export const rangeShortcuts: CustomShortcut[] = [
  ["range", ["field-disabled", "appearance:auto", "d:block", "cursor:pointer", "w:100%", "h:11", "p:0", "border-width:0"]],
  ["range--vertical", ["w:11@[.range&]", "h:40@[.range&]", "writing-mode:vertical-lr", "direction:rtl"]],
];
