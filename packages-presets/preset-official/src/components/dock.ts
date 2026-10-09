import { nativeControlDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const dockShortcuts: CustomShortcut[] = [
  ["dock", ["pos:fixed", "i-b:0", "i-s:0", "i-e:0", "z-index:1", "stack-row", "ali:stretch", "juc:space-around", "gap:1", "w:100%", "min-h:[calc(4rem_+_env(safe-area-inset-bottom))]", "p:2", "p-b:[max(0.5rem,env(safe-area-inset-bottom))]", "border-t-width:1"]],
  [
    "dock-item",
    [
      ...nativeControlDisabled,
      "stack-column",
      "ali:center",
      "juc:start",
      "gap:1px",
      "pos:relative",
      "flex-shrink:1",
      "flex-basis:100%",
      "max-w:32",
      "min-inline-size:0",
      "m-b:2",
      "rd:4x",
      "cursor:pointer",
      "appearance:none",
      "decoration-line:none",
      "font-family:inherit",
      "text-indent:initial",
      "w:5@[:where(&)>svg]",
      "h:5@[:where(&)>svg]",
      "flex-shrink:0@[:where(&)>svg]",
    ],
  ],
  ["dock-item--current", ["font-weight:5x"]],
  ["dock-label", ["text-caption", "max-w:100%", "overflow-wrap:anywhere", "text-align:center"]],
];
