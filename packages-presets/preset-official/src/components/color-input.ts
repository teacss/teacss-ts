import { nativeFieldDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const colorInputShortcuts: CustomShortcut[] = [
  [
    "color-input",
    [
      ...nativeFieldDisabled,
      "appearance:auto",
      "box-sizing:border-box",
      "d:inline-block",
      "flex-shrink:0",
      "min-inline-size:0",
      "w:9",
      "h:9",
      "w:8@sm",
      "h:8@sm",
      "p:1",
      "rd:2x",
      "border-width:1",
      "border-color:neutral-800",
      "vertical-align:middle",
      "cursor:pointer",
      "p:0@[&::-webkit-color-swatch-wrapper]",
      "rd:2x@[&::-webkit-color-swatch]",
      "rd:2x@[&::-moz-color-swatch]",
      "border-color:[ButtonBorder]@forced-colors",
    ],
  ],
];
