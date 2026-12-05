import { nativeFieldDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const colorInputShortcuts: CustomShortcut[] = [
  [
    "color-input",
    [
      "ring-solid@[:where(&:focus-visible)]",
      "border-color:neutral-850@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]",
      ...nativeFieldDisabled,
      "appearance:auto",
      "box-sizing:border-box",
      "d:inline-block",
      "flex-shrink:0",
      "min-inline-size:0",
      "w:[var(--teacss-official-control-size,calc(var(--spacing)*9))]",
      "h:[var(--teacss-official-control-size,calc(var(--spacing)*9))]",
      "w:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm",
      "h:[var(--teacss-official-control-size,calc(var(--spacing)*8))]@sm",
      "p:1",
      "rd:3x",
      "border-width:1",
      "border-color:neutral-800",
      "vertical-align:middle",
      "cursor:pointer",
      "p:0@[&::-webkit-color-swatch-wrapper]",
      "rd:[calc(var(--radius-3x)_-_var(--spacing)_-_1px)]@[&::-webkit-color-swatch]",
      "rd:[calc(var(--radius-3x)_-_var(--spacing)_-_1px)]@[&::-moz-color-swatch]",
      "border-color:[ButtonBorder]@forced-colors",
    ],
  ],
];
