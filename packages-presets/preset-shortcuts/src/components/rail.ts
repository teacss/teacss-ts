import type { CustomShortcut } from "../types";

export const railShortcuts: CustomShortcut[] = [
  ["rail", ["d:flex", "w:100%", "min-inline-size:0"]],
  ["rail-side", ["flex-shrink:0", "pos:sticky", "i-t:[var(--rail-offset,0px)]", "h:[calc(100dvh_-_var(--rail-offset,0px))]", "overflow-y:auto", "overscroll-behavior:contain"]],
  ["rail-main", ["flex:1", "min-inline-size:0"]],
];
