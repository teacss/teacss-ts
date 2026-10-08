import type { CustomShortcut } from "../types";

export const btnShortcuts: CustomShortcut[] = [
  ["btn", ["control-base", "block-size:auto", "min-block-size:9", "min-block-size:8@sm", "p-inline:3", "p-block:1", "decoration-line:none"]],
  // 24px for table rows and toolbars; overrides exactly what btn sets, sorting after it.
  ["btn--compact", ["min-block-size:6", "min-block-size:6@sm", "p-inline:2", "p-block:0", "gap:1.5", "font-size:2x", "line-height:2x"]],
];
