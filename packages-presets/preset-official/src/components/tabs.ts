import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const tabsShortcuts: CustomShortcut[] = [
  ["tab-group", [elementDisplay("grid"), "min-inline-size:0", "gap:2"]],
  ["tab-list", ["inline-hstack", "max-w:100%", "w:fit", "justify-content:start", "gap:0.5", "rd:4x", "p:0.5", "overflow-x:auto", "scrollbar-width:thin"]],
  ["tab-list--vertical", ["flex-direction:column@[.tab-list&]", "align-items:stretch@[.tab-list&]", "overflow-x:visible@[.tab-list&]"]],
  ["tab", ["control-icon", "control-disabled", "text-label", "inline-centered", "pos:relative", "flex:[1_0_auto]", "min-h:9", "min-h:8@sm", "min-w:9", "gap:1.5", "rd:3x", "border-width:1", "p-x:2.5", "p-y:1", "text-align:center", "white-space:nowrap", "appearance:none", "cursor:pointer"]],
  ["tab-content", ["w:100%", "min-inline-size:0", "rd:3x", "p:4"]],
];
