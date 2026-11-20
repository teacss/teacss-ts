import { nativeControlDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const listboxShortcuts: CustomShortcut[] = [
  ["listbox", ["plain-list", "stack-column", "scroll-y", "p:1", "scroll-p-y:1"]],
  [
    "listbox-option",
    [
      "control-icon",
      "hoverable",
      ...nativeControlDisabled,
      "bg-color:primary-200@aria-selected",
      "bg-color:primary-300@aria-selected@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]",
      "text-color:neutral-950@aria-selected",
      "opacity:100@[&[aria-selected=true]>.choice-marker]",
      "text-color:Highlight@forced-colors@[&[aria-selected=true]>.choice-marker]",
      "label-2x",
      "pos:relative",
      "stack-row",
      "w:100%",
      "min-h:8",
      "min-h:7@sm",
      "gap:2",
      "rd:2x",
      "p-x:2",
      "p-y:1",
      "text-align:start",
      "cursor:default",
    ],
  ],
  ["listbox-group", ["stack-column"]],
  ["listbox-empty", ["label-2x", "p:2", "text-align:center"]],
];
