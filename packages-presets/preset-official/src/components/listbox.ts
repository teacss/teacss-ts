import { nativeControlDisabled } from "../commons/control";
import type { CustomShortcut } from "../types";

export const listboxShortcuts: CustomShortcut[] = [
  ["listbox", ["plain-list", "stack-column", "scroll-y", "gap:1px", "p:1", "scroll-p-y:1"]],
  [
    "listbox-option",
    [
      "control-icon",
      "ring-solid@[:where(&:focus-visible)]",
      "outline-offset:-2@[:where(&:focus-visible)]",
      "bg-color:neutral-150@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
      ...nativeControlDisabled,
      "bg-color:primary-200@aria-selected",
      "bg-color:primary-300@aria-selected@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors",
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
      "rd:[calc(var(--radius-4x)_-_var(--spacing)_-_1px)]",
      "p-x:2",
      "p-y:1",
      "text-align:start",
      "cursor:default",
    ],
  ],
  ["listbox-group", ["stack-column", "gap:1px"]],
  ["listbox-empty", ["label-2x", "p:2", "text-align:center"]],
];
