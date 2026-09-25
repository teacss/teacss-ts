import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const indicatorShortcuts: CustomShortcut[] = [
  ["indicator", ["pos:relative", elementDisplay("inline-flex"), "w:fit", "max-w:100%"]],
  ["indicator-item", ["pos:absolute", "z-index:1", "white-space:nowrap", "i-t:0@[:where(&)]", "i-b:auto@[:where(&)]", "i-s:auto@[:where(&)]", "i-e:0@[:where(&)]", "translate-x:50%@[:where(&)]", "translate-y:-50%@[:where(&)]", "translate-x:-50%@[:where(&:dir(rtl))]"]],
  ["indicator-item--start", ["i-s:0", "i-e:auto", "translate-x:-50%", "translate-x:50%@[&:where(:dir(rtl))]"]],
  ["indicator-item--center", ["i-s:50%", "i-e:auto", "translate-x:-50%", "translate-x:50%@[&:where(:dir(rtl))]"]],
  ["indicator-item--end", ["i-s:auto", "i-e:0", "translate-x:50%", "translate-x:-50%@[&:where(:dir(rtl))]"]],
  ["indicator-item--top", ["i-t:0", "i-b:auto", "translate-y:-50%"]],
  ["indicator-item--middle", ["i-t:50%", "i-b:auto", "translate-y:-50%"]],
  ["indicator-item--bottom", ["i-t:auto", "i-b:0", "translate-y:50%"]],
];
