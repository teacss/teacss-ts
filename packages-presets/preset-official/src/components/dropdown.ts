import type { CustomShortcut } from "../types";

export const dropdownShortcuts: CustomShortcut[] = [
  ["dropdown", ["pos:relative", "d:inline-grid"]],
  ["dropdown-panel", ["overlay-bounds", "w:max", "min-w:32", "rd:4x", "border-width:1", "p:1"]],
  ["dropdown-panel--popover", ["d:none@[.dropdown-panel&]", "d:grid@[.dropdown-panel&:popover-open]", "pos:fixed@[.dropdown-panel&]", "i:auto@[.dropdown-panel&]", "m:0@[.dropdown-panel&]"]],
  ["dropdown-panel--floating", ["d:grid@[.dropdown-panel&]", "d:none@[.dropdown-panel&[hidden]]"]],
  ["dropdown-content", ["dropdown-panel", "pos:absolute", "z-index:50", "i-t:100%", "i-s:0", "m-t:1", "d:grid", "d:none@[[hidden]]"]],
  ["dropdown--end", ["i-s:auto@[&_>_.dropdown-content]", "i-e:0@[&_>_.dropdown-content]"]],
  ["dropdown--top", ["i-t:auto@[&_>_.dropdown-content]", "i-b:100%@[&_>_.dropdown-content]", "m-t:0@[&_>_.dropdown-content]", "m-b:1@[&_>_.dropdown-content]"]],
];
