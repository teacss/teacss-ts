import { iconGlyph } from "../commons/control";
import type { CustomShortcut } from "../types";

export const kbdShortcuts: CustomShortcut[] = [
  [
    "kbd",
    [
      "center-flex-inline",
      "flex-shrink:0",
      "gap:0.25em",
      "min-w:1.75em",
      "h:fit",
      "p-x:0.5em",
      "p-b:0.05em",
      "rd:1x",
      "font-family:inherit",
      "font-size:[0.75em]",
      "line-height:[1.7em]",
      "font-weight:4x",
      "word-spacing:[-0.1em]",
      "vertical-align:text-top",
      "pos:relative",
      "i-t:-0.03em",
      "white-space:nowrap",
      "user-select:none",
      "bg-color:neutral-100",
      "text-color:neutral-950",
      "inset-shadow:[0_-0.08em_var(--color-neutral-600)]",
      "shadow:[0_0_0_0.05em_var(--color-neutral-500),0_0.08em_0.17em_color-mix(in_oklab,var(--color-neutral-950)_12%,transparent)]",
      "outline-style:solid@forced-colors",
      "outline-width:1@forced-colors",
      "w:1em@[:where(&)_svg]",
      "h:1em@[:where(&)_svg]",
      `font-size:[1em]@[:where(&)_${iconGlyph}]`,
    ],
  ],
  ["kbd-group", ["stack-row-inline", "gap:0.25em"]],
];
