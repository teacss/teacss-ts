import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const alertShortcuts: CustomShortcut[] = [
  [
    "alert",
    [
      elementDisplay("grid"),
      "align-items:start",
      "min-inline-size:0",
      "w:100%",
      "p:4",
      "rd:5x",
      "border-width:1",
      "font-size:2x",
      "line-height:3x",
      "gap-row:1",
      "gap-column:3",
      "grid-columns:[minmax(0,1fr)]",
      "grid-columns:[max-content_minmax(0,1fr)]@[&:has(>svg)]",
      "grid-columns:[minmax(0,1fr)_auto]@[&:has(>:is(button,a))]",
      "grid-columns:[max-content_minmax(0,1fr)_auto]@[&:has(>svg):has(>:is(button,a))]",
      "align-self:center@[:where(&)>:is(button,a)]",
      "w:4@[:where(&)>svg]",
      "h:4@[:where(&)>svg]",
      "m-u:1@[:where(&)>svg]",
      "flex-shrink:0@[:where(&)>svg]",
    ],
  ],
  ["alert-title", ["hstack", "heading-inherit", "text-balance", "gap:2", "m:0", "font-size:2x", "line-height:3x", "font-weight:5x", "w:4@[:where(&)_svg]", "h:4@[:where(&)_svg]", "flex-shrink:0@[:where(&)_svg]", "pointer-events:none@[:where(&)_svg]"]],
  ["alert-description", ["m:0", "font-size:2x", "line-height:3x", "text-wrap:pretty", "overflow-wrap:break-word"]],
];
