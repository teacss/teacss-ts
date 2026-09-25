import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["hstack", [elementDisplay("flex"), "flex-direction:row", "align-items:center"]],
  ["inline-hstack", [elementDisplay("inline-flex"), "flex-direction:row", "align-items:center"]],
  ["vstack", [elementDisplay("flex"), "flex-direction:column"]],
  ["centered", [elementDisplay("flex"), "align-items:center", "justify-content:center"]],
  ["inline-centered", [elementDisplay("inline-flex"), "align-items:center", "justify-content:center"]],
  ["scroll-x", ["min-inline-size:0", "overflow-x:auto", "overscroll-behavior-x:contain"]],
  ["scroll-y", ["min-block-size:0", "overflow-y:auto", "overscroll-behavior-y:contain"]],
];
