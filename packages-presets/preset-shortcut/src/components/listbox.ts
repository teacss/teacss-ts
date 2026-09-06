import type { CustomShortcut } from "../types";

export const listboxShortcuts: CustomShortcut[] = [
  ["listbox", ["plain-list", "vstack", "scroll-y", "p:1", "scroll-p-y:1"]],
  ["listbox-option", ["control-icon", "control-disabled", "text-control", "pos:relative", "hstack", "d:none@[[hidden]]", "w:100%", "min-h:8", "min-h:7@sm", "gap:2", "rd:2x", "p-x:2", "p-y:1", "text-align:start", "cursor:default", "user-select:none"]],
  ["listbox-group", ["vstack", "d:none@[[hidden]]"]],
  ["listbox-empty", ["text-control", "p:2", "text-align:center"]],
];
