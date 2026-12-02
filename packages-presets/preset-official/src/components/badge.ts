import { iconGlyph, iconGlyphSize, svgOrIconGlyph } from "../commons/control";
import type { CustomShortcut } from "../types";

export const badgeShortcuts: CustomShortcut[] = [
  [
    "badge",
    [
      "center-flex-inline",
      "label-1x",
      "flex-shrink:0",
      "gap:1",
      "h:5.5",
      "h:4.5@sm",
      "min-w:5.5",
      "min-w:4.5@sm",
      "p-x:1",
      "rd:1x",
      "border-width:1",
      "border-color:transparent",
      "font-weight:5x",
      "font-variant-numeric:tabular-nums",
      "white-space:nowrap",
      "w:3.5@[:where(&)_svg]",
      "h:3.5@[:where(&)_svg]",
      `${iconGlyphSize(3.5)}@[:where(&)_${iconGlyph}]`,
      `flex-shrink:0@[:where(&)_${svgOrIconGlyph}]`,
      `pointer-events:none@[:where(&)_${svgOrIconGlyph}]`,
      "w:3@[:where(&)_svg]@sm",
      "h:3@[:where(&)_svg]@sm",
      `${iconGlyphSize(3)}@[:where(&)_${iconGlyph}]@sm`,
    ],
  ],
  [
    "badge--link",
    ["pos:relative", "min-h:6", "content:empty@::before", "pos:absolute@::before", "i-s:50%@::before", "i-t:50%@::before", "translate-x:-50%@::before", "translate-y:-50%@::before", "translate-x:50%@[:where(:dir(rtl))]@::before", "w:100%@::before", "h:100%@::before", "min-w:6@::before", "min-h:6@::before"],
  ],
];
