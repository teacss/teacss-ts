import type { CustomShortcut } from "../types";

export const toolbarShortcuts: CustomShortcut[] = [
  ["toolbar", ["stack-row", "pos:relative", "min-inline-size:0", "gap:2", "p:1", "scroll-p:1", "material-sunken", "rd:4x", "overflow-x:auto"]],
  ["toolbar-group", ["stack-row", "flex-shrink:0", "gap:1"]],
  ["toolbar--wrap", ["flex-wrap:wrap", "flex-wrap:wrap@[&>.toolbar-group]", "flex-shrink:1@[&>.toolbar-group]", "min-inline-size:0@[&>.toolbar-group]", "white-space:normal@[&>.toolbar-group>.btn]", "max-inline-size:100%@[&>.toolbar-group>.btn]", "overflow-wrap:anywhere@[&>.toolbar-group>.btn]"]],
  ["toolbar--vertical", ["flex-direction:column@[.toolbar&]", "ali:stretch@[.toolbar&]", "overflow-x:visible@[.toolbar&]", "border-s-width:0@[:where(&)>.toolbar-separator]", "border-u-width:1@[:where(&)>.toolbar-separator]", "m-y:0@[:where(&)>.toolbar-separator]", "m-x:1.5@[:where(&)>.toolbar-separator]"]],
  ["toolbar-separator", ["flex-shrink:0", "flex-grow:0", "flex-basis:px", "als:stretch", "pointer-events:none", "border-width:0@[:where(&)]", "border-s-width:1@[:where(&)]", "m-y:1.5@[:where(&)]"]],
];
