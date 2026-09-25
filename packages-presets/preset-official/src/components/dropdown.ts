import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const dropdownShortcuts: CustomShortcut[] = [
  ["dropdown", ["pos:relative", elementDisplay("inline-grid")]],
  ["dropdown-panel", ["overlay-bounds", "w:max", "min-inline-size:[min(calc(var(--spacing)_*_32),max(0px,calc(100vw_-_2rem)))]", "rd:4x", "border-width:1", "p:1"]],
  ["dropdown-panel--popover", [elementDisplay("none", "@[.dropdown-panel&]"), elementDisplay("grid", "@[.dropdown-panel&:popover-open]"), "pos:fixed@[.dropdown-panel&]", "i:auto@[.dropdown-panel&]", "m:0@[.dropdown-panel&]"]],
  ["dropdown-panel--floating", [elementDisplay("grid", "@[.dropdown-panel&]")]],
  ["dropdown-content", ["dropdown-panel", "pos:absolute", "z-index:50", "i-t:100%", "i-s:0", "m-t:1", elementDisplay("grid")]],
  ["dropdown--end", ["i-s:auto@[&_>_.dropdown-content]", "i-e:0@[&_>_.dropdown-content]"]],
  ["dropdown--top", ["i-t:auto@[&_>_.dropdown-content]", "i-b:100%@[&_>_.dropdown-content]", "m-t:0@[&_>_.dropdown-content]", "m-b:1@[&_>_.dropdown-content]"]],
];
