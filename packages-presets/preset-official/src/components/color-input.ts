import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const colorInputShortcuts: CustomShortcut[] = [
  [
    "color-input",
    [
      "field-disabled",
      "appearance:auto",
      "box-sizing:border-box",
      elementDisplay("inline-block"),
      "flex-shrink:0",
      "min-inline-size:0",
      "w:9",
      "h:9",
      "w:8@sm",
      "h:8@sm",
      "p:1",
      "rd:4x",
      "border-width:1",
      "vertical-align:middle",
      "cursor:pointer",
      "p:0@[&::-webkit-color-swatch-wrapper]",
      "rd:2x@[&::-webkit-color-swatch]",
      "rd:2x@[&::-moz-color-swatch]",
    ],
  ],
];
