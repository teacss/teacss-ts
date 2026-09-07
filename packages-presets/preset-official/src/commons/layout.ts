import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["hstack", ["d:flex", "flex-direction:row", "align-items:center"]],
  ["inline-hstack", ["d:inline-flex", "flex-direction:row", "align-items:center"]],
  ["vstack", ["d:flex", "flex-direction:column"]],
  ["centered", ["d:flex", "align-items:center", "justify-content:center"]],
  ["inline-centered", ["d:inline-flex", "align-items:center", "justify-content:center"]],
  ["scroll-x", ["min-inline-size:0", "overflow-x:auto", "overscroll-behavior-x:contain"]],
  ["scroll-y", ["min-block-size:0", "overflow-y:auto", "overscroll-behavior-y:contain"]],
];
