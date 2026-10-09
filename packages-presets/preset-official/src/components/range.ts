import { nativeFieldDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const rangeShortcuts: CustomShortcut[] = [
  ["range", [...nativeFieldDisabled, "look-ring@focus-visible", "outline-style:solid@focus-visible", "opacity:100@focus-visible", "appearance:auto", "d:block", "cursor:pointer", "w:100%", "h:11", "p:0", "border-width:0"]],
  ["range--vertical", ["w:11@[.range&]", "h:40@[.range&]", "writing-mode:vertical-lr", "direction:rtl"]],
];
