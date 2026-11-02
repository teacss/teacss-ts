import { iconGlyph, iconGlyphSize } from "../commons/control";
import type { CustomShortcut } from "../types";

export const kbdShortcuts: CustomShortcut[] = [
  ["kbd", ["center-flex-inline", "flex-shrink:0", "gap:1", "h:6", "h:5@sm", "min-w:6", "min-w:5@sm", "p-x:1.5", "rd:1x", "font-size:1x", "line-height:1x", "font-weight:5x", "vertical-align:middle", "white-space:nowrap", "w:3@[:where(&)_svg]", "h:3@[:where(&)_svg]", `${iconGlyphSize(3)}@[:where(&)_${iconGlyph}]`]],
  ["kbd-group", ["stack-row-inline", "gap:1"]],
];
