import type { CustomShortcut } from "../types";

export const checkboxShortcuts: CustomShortcut[] = [
  [
    "checkbox",
    [
      "checkable-base",
      "w:4.5",
      "h:4.5",
      "w:4@sm",
      "h:4@sm",
      "p:0.5",
      "rd:1x",
      "border-width:1",
      "content:empty@::before",
      "pos:absolute@::before",
      "i:-1@::before",
      "content:empty@::after",
      "d:block@::after",
      "w:100%@::after",
      "h:100%@::after",
      "rotate:45@::after",
      "opacity:0@::after",
      "clip-path:[polygon(20%_100%,20%_80%,50%_80%,50%_80%,70%_80%,70%_100%)]@::after",
      "checkbox--checked@[&:is(:checked,[aria-checked=true])]",
      "checkbox--mixed@[&:is(:indeterminate,[aria-checked=mixed])]",
      "transition:[opacity_100ms_ease-out]@::after",
      "transition:none@motion-reduce@::after",
      "appearance:auto@forced-colors@[&:is(input)]",
      "bg-color:Canvas@forced-colors@[&:not(input)]",
      "border-color:CanvasText@forced-colors@[&:not(input)]",
      "bg-color:CanvasText@forced-colors@[&:not(input)]@::after",
      "d:none@forced-colors@[&:is(input)]@::after",
    ],
  ],
  // State looks: the checkbox composes them with native and ARIA state; a
  // framework attaches its own (`checkbox--checked@data-checked`).
  ["checkbox--checked", ["opacity:100@::after", "clip-path:[polygon(20%_100%,20%_80%,50%_80%,50%_0%,70%_0%,70%_100%)]@::after"], { sort: 1 }],
  ["checkbox--mixed", ["opacity:100@::after", "rotate:0@::after", "translate:[0_-35%]@::after", "clip-path:[polygon(20%_100%,20%_80%,50%_80%,50%_80%,80%_80%,80%_100%)]@::after"], { sort: 1 }],
  ["checkbox-control", ["pos:relative", "d:inline-flex", "flex-shrink:0"]],
  ["checkbox-indicator", ["fill-absolute", "m:auto", "w:3.5", "h:3.5", "w:3@sm", "h:3@sm", "pointer-events:none", "opacity:0", "transition-opacity", "transition:none@motion-reduce", "d:none@forced-colors"]],
  ["checkbox-indicator-mixed", ["fill-absolute", "m:auto", "w:3.5", "h:3.5", "w:3@sm", "h:3@sm", "pointer-events:none", "opacity:0", "transition-opacity", "transition:none@motion-reduce", "d:none@forced-colors"]],
];
