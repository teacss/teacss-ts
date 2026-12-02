import { iconGlyph, iconGlyphSize, nativeControlDisabled, svgOrIconGlyph } from "../commons/control";
import type { CustomShortcut } from "../types";

export const dockShortcuts: CustomShortcut[] = [
  ["dock", ["pos:fixed", "i-b:0", "i-s:0", "i-e:0", "z-index:40", "stack-row", "ali:stretch", "juc:space-around", "gap:1", "w:100%", "min-h:[calc(4rem_+_env(safe-area-inset-bottom))]", "p:2", "p-b:[max(0.5rem,env(safe-area-inset-bottom))]", "border-t-width:1", "border-color:neutral-500"]],
  [
    "dock-item",
    [
      "hoverable",
      ...nativeControlDisabled,
      "bg-color:primary-200@aria-[current=page]",
      "bg-color:primary-300@aria-[current=page]@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]",
      "text-color:neutral-950@aria-[current=page]",
      "decoration-line:underline@aria-[current=page]",
      "stack-column",
      "ali:center",
      "juc:start",
      "gap:1px",
      "pos:relative",
      "flex-shrink:1",
      "flex-basis:100%",
      "max-w:32",
      "min-inline-size:0",
      "m-b:2",
      "rd:2x",
      "cursor:pointer",
      "appearance:none",
      "decoration-line:none",
      "font-family:inherit",
      "text-indent:initial",
      "w:5@[:where(&)>svg]",
      "h:5@[:where(&)>svg]",
      `${iconGlyphSize(5)}@[:where(&)>${iconGlyph}]`,
      `flex-shrink:0@[:where(&)>${svgOrIconGlyph}]`,
    ],
  ],
  ["dock-label", ["label-1x", "max-w:100%", "overflow-wrap:anywhere", "text-align:center"]],
];
