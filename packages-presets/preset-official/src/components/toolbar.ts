import type { CustomShortcut } from "../types";

export const toolbarShortcuts: CustomShortcut[] = [
  ["toolbar", ["hstack", "pos:relative", "min-inline-size:0", "gap:2", "p:1", "scroll-p:1", "rd:5x", "border-width:1", "overflow-x:auto"]],
  ["toolbar-group", ["hstack", "flex-shrink:0", "gap:1"]],
  ["toolbar--vertical", ["flex-direction:column@[.toolbar&]", "align-items:stretch@[.toolbar&]", "overflow-x:visible@[.toolbar&]"]],
  [
    "toolbar-separator",
    [
      "flex-shrink:0",
      "flex-grow:0",
      "flex-basis:px",
      "align-self:stretch",
      "pointer-events:none",
      "border-width:0",
      "border-s-width:1",
      "m-y:1.5",
      "border-s-width:0@[.toolbar.toolbar--vertical_>_&]",
      "border-u-width:1@[.toolbar.toolbar--vertical_>_&]",
      "m-y:0@[.toolbar.toolbar--vertical_>_&]",
      "m-x:1.5@[.toolbar.toolbar--vertical_>_&]",
    ],
  ],
];
