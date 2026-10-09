import { nativeControlDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const listboxShortcuts: CustomShortcut[] = [
  ["listbox", ["plain-list", "stack-column", "scroll-y", "p:1", "scroll-p-y:1"]],
  ["listbox-option", ["control-icon", ...nativeControlDisabled, "text-control", "pos:relative", "stack-row", "w:100%", "min-h:8", "min-h:7@sm", "gap:2", "rd:2x", "p-x:2", "p-y:1", "text-align:start", "cursor:default"]],
  ["listbox-group", ["stack-column"]],
  ["listbox-empty", ["text-control", "p:2", "text-align:center"]],
];
