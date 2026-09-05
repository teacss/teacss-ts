import type { CustomShortcut } from "../types";

export const dropdownShortcuts: CustomShortcut[] = [
  ["dropdown", ["pos:relative", "d:inline-grid"]],
  ["dropdown-panel", ["w:max", "min-w:32", "max-w:[calc(100vw_-_2rem)]", "max-h:[calc(100dvh_-_2rem)]", "overflow:auto", "overscroll-behavior:contain", "rd:4x", "border-width:1", "p:1"]],
  ["dropdown-content", ["dropdown-panel", "pos:absolute", "z-index:50", "i-t:100%", "i-s:0", "m-t:1", "d:grid", "d:none@[[hidden]]"]],
  ["dropdown--end", ["i-s:auto@[&_>_.dropdown-content]", "i-e:0@[&_>_.dropdown-content]"]],
  ["dropdown--top", ["i-t:auto@[&_>_.dropdown-content]", "i-b:100%@[&_>_.dropdown-content]", "m-t:0@[&_>_.dropdown-content]", "m-b:1@[&_>_.dropdown-content]"]],
];
