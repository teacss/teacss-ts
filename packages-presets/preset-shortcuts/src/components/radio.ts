import type { CustomShortcut } from "../types";

export const radioShortcuts: CustomShortcut[] = [
  [
    "radio",
    [
      "checkable-base",
      "w:4.5",
      "h:4.5",
      "w:4@sm",
      "h:4@sm",
      "p:1",
      "p:0.875@sm",
      "rd:9999px",
      "border-width:1",
      "content:empty@::before",
      "d:block@::before",
      "w:100%@::before",
      "h:100%@::before",
      "rd:9999px@::before",
      "scale:0@::before",
      "scale:100@[&:is(:checked,[aria-checked=true])]@::before",
      "transition:[scale_150ms_ease-out]@::before",
      "transition:none@motion-reduce@::before",
      "appearance:auto@forced-colors@[&:is(input)]",
      "d:none@forced-colors@[&:is(input)]@::before",
    ],
  ],
];
