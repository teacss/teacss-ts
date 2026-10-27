import type { CustomShortcut } from "../types";

export const radioShortcuts: CustomShortcut[] = [
  ["radio--checked", ["scale:100@::before"], { sort: 1 }],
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
      "rd:50%",
      "border-width:1",
      "content:empty@::before",
      "d:block@::before",
      // Center via translation so an odd-sized dot does not snap off-center when painted.
      "pos:absolute@::before",
      "i-t:50%@::before",
      "i-s:50%@::before",
      "translate:[-50%_-50%]@::before",
      "translate:[50%_-50%]@[:where(:dir(rtl))]@::before",
      "w:[calc(100%_-_var(--spacing)*2)]@::before",
      "h:[calc(100%_-_var(--spacing)*2)]@::before",
      "w:[calc(100%_-_var(--spacing)*1.75)]@sm@::before",
      "h:[calc(100%_-_var(--spacing)*1.75)]@sm@::before",
      "rd:50%@::before",
      "scale:0@::before",
      "radio--checked@[&:is(:checked,[aria-checked=true])]",
      "transition:[scale_150ms_ease-out]@::before",
      "transition:none@motion-reduce@::before",
      "appearance:auto@forced-colors@[&:is(input)]",
      "d:none@forced-colors@[&:is(input)]@::before",
    ],
  ],
];
