import type { CustomShortcut } from "../types";

export const layoutShortcuts: CustomShortcut[] = [
  ["stack-row", ["d:flex", "flex-direction:row", "align-items:center"]],
  ["stack-row-inline", ["d:inline-flex", "flex-direction:row", "align-items:center"]],
  ["stack-column", ["d:flex", "flex-direction:column"]],
  ["center-flex", ["d:flex", "align-items:center", "justify-content:center"]],
  ["center-flex-inline", ["d:inline-flex", "align-items:center", "justify-content:center"]],
  ["center-grid", ["d:grid", "place-items:center"]],
  ["fill-flex", ["flex:1", "min-inline-size:0", "min-block-size:0"]],
  ["fill-absolute", ["pos:absolute", "i:0"]],
  ["fill-fixed", ["pos:fixed", "i:0"]],
  ["scroll-x", ["min-w:0", "overflow-x:auto", "overscroll-behavior-x:contain"]],
  ["scroll-y", ["min-h:0", "overflow-y:auto", "overscroll-behavior-y:contain"]],
  ["scroll-inline", ["min-inline-size:0", "overflow-inline:auto", "overscroll-behavior-inline:contain"]],
  ["scroll-block", ["min-block-size:0", "overflow-block:auto", "overscroll-behavior-block:contain"]],
];
