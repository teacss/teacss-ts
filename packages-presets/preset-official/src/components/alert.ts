import { iconGlyph, iconGlyphSize, svgOrIconGlyph } from "../commons/control";
import type { CustomShortcut } from "../types";

export const alertShortcuts: CustomShortcut[] = [
  [
    "alert",
    [
      "d:grid",
      "ali:start",
      "min-inline-size:0",
      "w:100%",
      "p:4",
      "material-surface",
      "font-size:2x",
      "line-height:3x",
      "gap-row:1",
      "gap-column:3",
      "grid-columns:[minmax(0,1fr)]",
      `grid-columns:[max-content_minmax(0,1fr)]@[&:has(>${svgOrIconGlyph})]`,
      "grid-columns:[minmax(0,1fr)_auto]@[&:has(>:is(button,a))]",
      `grid-columns:[max-content_minmax(0,1fr)_auto]@[&:has(>${svgOrIconGlyph}):has(>:is(button,a))]`,
      "als:center@[:where(&)>:is(button,a)]",
      "w:4@[:where(&)>svg]",
      "h:4@[:where(&)>svg]",
      `${iconGlyphSize(4)}@[:where(&)>${iconGlyph}]`,
      `m-u:1@[:where(&)>${svgOrIconGlyph}]`,
      `flex-shrink:0@[:where(&)>${svgOrIconGlyph}]`,
    ],
  ],
  [
    "alert-title",
    ["stack-row", "heading-inherit", "text-balance", "gap:2", "m:0", "font-size:2x", "line-height:3x", "font-weight:5x", "w:4@[:where(&)_svg]", "h:4@[:where(&)_svg]", `${iconGlyphSize(4)}@[:where(&)_${iconGlyph}]`, `flex-shrink:0@[:where(&)_${svgOrIconGlyph}]`, `pointer-events:none@[:where(&)_${svgOrIconGlyph}]`],
  ],
  ["alert-description", ["m:0", "font-size:2x", "line-height:3x", "text-wrap:pretty", "overflow-wrap:break-word"]],
  ["alert--general", ["border-color:general-900@[.alert&]", "border-color:general-900@surface-layered@[.alert&]", "text-color:general-900@[:where(&)>.alert-title]", "text-color:general-900@[:where(&)>*>.alert-title]", `text-color:general-900@[:where(&)>${svgOrIconGlyph}]`]],
  ["alert--success", ["border-color:success-900@[.alert&]", "border-color:success-900@surface-layered@[.alert&]", "text-color:success-900@[:where(&)>.alert-title]", "text-color:success-900@[:where(&)>*>.alert-title]", `text-color:success-900@[:where(&)>${svgOrIconGlyph}]`]],
  ["alert--warning", ["border-color:warning-900@[.alert&]", "border-color:warning-900@surface-layered@[.alert&]", "text-color:warning-900@[:where(&)>.alert-title]", "text-color:warning-900@[:where(&)>*>.alert-title]", `text-color:warning-900@[:where(&)>${svgOrIconGlyph}]`]],
  ["alert--failure", ["border-color:failure-900@[.alert&]", "border-color:failure-900@surface-layered@[.alert&]", "text-color:failure-900@[:where(&)>.alert-title]", "text-color:failure-900@[:where(&)>*>.alert-title]", `text-color:failure-900@[:where(&)>${svgOrIconGlyph}]`]],
];
