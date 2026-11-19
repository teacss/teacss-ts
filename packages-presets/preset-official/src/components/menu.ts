import { iconGlyph, iconGlyphSize, nativeControlDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const menuShortcuts: CustomShortcut[] = [
  ["menu", ["plain-list", "label-2x", "stack-column", "flex-wrap:wrap", "w:fit", "p:2"]],
  ["menu--horizontal", ["d:inline-flex@[.menu&]", "flex-direction:row@[.menu&]", "flex-wrap:wrap@[.menu&]", "ali:start@[.menu&]"]],
  ["menu-item", ["stack-column", "ali:stretch", "flex-shrink:0", "min-inline-size:0", "pos:relative"]],
  [
    "menu-action",
    [
      "control-icon",
      ...nativeControlDisabled,
      "label-2x",
      "pos:relative",
      "stack-row",
      "gap:2",
      "w:100%",
      "min-inline-size:0",
      "min-h:8",
      "min-h:7@sm",
      // A row inside an 8px panel with 4px padding: concentric at 4px.
      "rd:2x",
      "p-x:2",
      "p-y:1",
      "text-align:start",
      "white-space:nowrap@[:where(&)]",
      "decoration-line:none",
      "cursor:pointer",
      "appearance:none",
      "font-family:inherit",
      "font-style:normal",
      "font-weight:4x",
      "letter-spacing:inherit",
      "text-indent:initial",
    ],
  ],
  ["menu-indicator", ["center-flex-inline", "pos:absolute", "i-s:1.5", "w:4", "h:4", "opacity:0", "pointer-events:none", "transition-opacity", "transition:none@motion-reduce", "w:4@[:where(&)_svg]", "h:4@[:where(&)_svg]", `${iconGlyphSize(4)}@[:where(&)_${iconGlyph}]`]],
  ["menu-label", ["label-1x", "font-weight:5x", "p-x:2", "p-y:1.5"]],
  ["menu-submenu", ["plain-list", "stack-column", "pos:relative", "white-space:nowrap", "m-s:4", "p-s:2", "border-s-width:1"]],
  ["menu-separator", ["list-style-type:none", "h:0", "m-block:1", "m-inline:-1", "border-width:0", "border-t-width:1"]],
  ["menu-shortcut", ["label-1x", "m-s:auto", "flex-shrink:0", "font-weight:5x", "letter-spacing:0.1em", "pointer-events:none"]],
];
