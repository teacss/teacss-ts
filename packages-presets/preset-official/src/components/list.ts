import { iconGlyph, iconGlyphSize, svgOrIconGlyph } from "../commons/control";
import type { CustomShortcut } from "../types";

export const listShortcuts: CustomShortcut[] = [
  ["list", ["plain-list", "prose-2x", "stack-column", "min-inline-size:0"]],
  ["list-row", ["stack-row", "flex-wrap:wrap", "gap:4", "min-inline-size:0", "p:4", "rd:3x", "pos:relative"]],
  ["list-content", ["stack-column", "flex:[1_1_12ch]", "content-wrap", "gap:1.5"]],
  ["list-media", ["center-flex", "flex-shrink:0", "gap:2"]],
  ["list-media--icon", ["w:8", "h:8", "rd:3x", "border-width:1", "w:4@[:where(&)_svg]", "h:4@[:where(&)_svg]", `${iconGlyphSize(4)}@[:where(&)_${iconGlyph}]`, `pointer-events:none@[:where(&)_${svgOrIconGlyph}]`]],
  ["list-media--image", ["w:10", "h:10", "rd:3x", "overflow:hidden", "w:100%@[:where(&)_img]", "h:100%@[:where(&)_img]", "object-fit:cover@[:where(&)_img]"]],
  ["list-title", ["stack-row", "heading-inherit", "gap:2", "font-weight:5x", "line-height:4x", "line-height:3x@sm"]],
  ["list-description", ["m:0", "line-height:4x", "line-height:3x@sm", "text-wrap:pretty"]],
  ["list-col-wrap", ["flex-basis:100%", "min-inline-size:0"]],
];
