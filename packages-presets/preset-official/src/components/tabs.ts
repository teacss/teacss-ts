import { controlBlock, controlInline, controlSize, nativeControlDisabled, responsiveControlText } from "../commons/control";
import type { CustomShortcut } from "../types";

export const tabsShortcuts: CustomShortcut[] = [
  ["tab-group", ["d:grid", "grid-columns:[minmax(0,1fr)]", "min-inline-size:0", "gap:2"]],
  ["tab-list", ["stack-row-inline", "max-w:100%", "w:fit", "juc:start", "gap:0.5", "rd:3x", "p:1", "scroll-p:1", "overflow-x:auto", "scrollbar-width:thin", "flex-wrap:wrap@print", "overflow:visible@print"]],
  ["tab-list--vertical", ["flex-direction:column@[.tab-list&]", "ali:stretch@[.tab-list&]", "overflow-x:visible@[.tab-list&]"]],
  [
    "tab",
    [
      "control-icon",
      ...nativeControlDisabled,
      ...responsiveControlText,
      "font-weight:5x",
      "center-flex-inline",
      "pos:relative",
      "flex:[1_0_auto]",
      ...controlSize("min-h", 9, 8),
      ...controlSize("min-w", 9),
      "gap:1.5",
      "rd:2x",
      "border-width:1",
      controlInline("p-x", 2.5),
      controlBlock("p-y", 1),
      "text-align:center",
      "white-space:nowrap@[:where(&)]",
      "appearance:none",
      "cursor:pointer",
    ],
  ],
  ["tab-content", ["w:100%", "min-inline-size:0", "rd:4x", "p:4"]],
];
