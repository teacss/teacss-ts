import type { CustomShortcut } from "../types";

export const dividerShortcuts: CustomShortcut[] = [
  [
    "divider",
    [
      "stack-row",
      "als:stretch",
      "flex-shrink:0",
      "h:auto",
      "border-width:0",
      "border-color:neutral-500",
      "content:empty@::before",
      "content:empty@::after",
      "flex-grow:1@::before",
      "flex-grow:1@::after",
      "min-w:4@::before",
      "min-w:4@::after",
      "text-align:center",
      "border-style:solid@::before",
      "border-style:solid@::after",
      "border-color:inherit@::before",
      "border-color:inherit@::after",
      "border-width:0@[:where(&)]@::before",
      "border-width:0@[:where(&)]@::after",
      "border-t-width:1@[:where(&)]@::before",
      "border-t-width:1@[:where(&)]@::after",
      "min-h:4@[:where(&):has(>*)]",
      "gap:4@[:where(&):has(>*)]",
    ],
  ],
  ["divider--block", ["flex-direction:column", "h:auto", "min-h:0", "w:4", "border-t-width:0@::before", "border-t-width:0@::after", "border-s-width:1@::before", "border-s-width:1@::after", "min-w:0@::before", "min-w:0@::after"]],
];
