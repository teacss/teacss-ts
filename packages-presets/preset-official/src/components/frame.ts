import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const frameShortcuts: CustomShortcut[] = [
  ["frame", [elementDisplay("flex"), "w:100%", "min-inline-size:0"]],
  ["frame-side", ["flex-shrink:0", "pos:sticky", "i-t:[var(--frame-offset,0px)]", "h:[calc(100dvh_-_var(--frame-offset,0px))]", "overflow-y:auto", "overscroll-behavior:contain"]],
  ["frame-main", ["flex:1", "min-inline-size:0"]],
];
