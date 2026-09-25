import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const rangeShortcuts: CustomShortcut[] = [
  ["range", ["field-disabled", "focus-ring", "outline-style:solid@focus-visible", "opacity:100@focus-visible", "appearance:auto", elementDisplay("block"), "cursor:pointer", "w:100%", "h:11", "p:0", "border-width:0"]],
  ["range--vertical", ["w:11@[.range&]", "h:40@[.range&]", "writing-mode:vertical-lr", "direction:rtl"]],
];
