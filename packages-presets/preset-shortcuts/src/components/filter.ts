import type { CustomShortcut } from "../types";

export const filterShortcuts: CustomShortcut[] = [
  [
    "filter",
    [
      "hstack",
      "flex-wrap:wrap",
      "min-inline-size:0",
      "m-e:2@[:where(&)_>_*:not([hidden]):where(:has(~*:not([hidden])))]",
      "overflow:hidden@[:where(&)_>_*]",
      "transition:[opacity_300ms_ease-out,visibility_300ms_ease-out,scale_200ms_ease-out]@[:where(&)_>_*]",
      "transition:none@motion-reduce@[:where(&)_>_*]",
      "transition:none@[:where(&)_>_*:focus-visible]",
      "pos:relative@[:where(&)_>_*:focus-visible]",
      "z-index:1@[:where(&)_>_*:focus-visible]",
      "opacity:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
      "scale:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
      "w:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
      "border-width:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
      "m-e:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
      "p-x:0@[&:not([data-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]",
    ],
  ],
  [
    "filter-reset",
    [
      "aspect-ratio:square",
      "vis:hidden@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "opacity:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "scale:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "w:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "border-width:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "m-e:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
      "p-x:0@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]",
    ],
  ],
];
