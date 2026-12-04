import type { CustomShortcut } from "../types";

const collapsedChoice = "@[&:not([data-filter-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]";
const inactiveReset = "@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]";

export const filterShortcuts: CustomShortcut[] = [
  ["filter-choice--collapsed", ["opacity:0", "scale:0", "w:0", "border-width:0", "m-e:0", "p-x:0"]],
  [
    "filter",
    [
      "stack-row",
      "flex-wrap:wrap",
      "gap-row:2",
      "min-inline-size:0",
      "m-e:2@[:where(&)_>_*:not([hidden]):where(:has(~*:not([hidden])))]",
      "overflow:hidden@[:where(&)_>_*]",
      "transition:[opacity_150ms_ease-out,visibility_150ms_ease-out]@[:where(&)_>_*]",
      "transition:none@motion-reduce@[:where(&)_>_*]",
      "transition:none@[:where(&)_>_*:focus-visible]",
      "pos:relative@[:where(&)_>_*:focus-visible]",
      "bg-color:primary-200@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]",
      "bg-color:primary-300@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset):hover:where(:not(:disabled,[aria-disabled=true]))]@hover-hover@!forced-colors",
      "text-color:primary-950@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]",
      "border-color:transparent@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]",
      "border-color:Highlight@forced-colors@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset)]",
      "border-color:Highlight@forced-colors@[&>:where(:checked,[aria-pressed=true]):not(.filter-reset):hover]",
      "z-index:1@[:where(&)_>_*:focus-visible]",
      `filter-choice--collapsed${collapsedChoice}`,
    ],
  ],
  ["filter-reset", ["aspect-ratio:square", `vis:hidden${inactiveReset}`, `filter-choice--collapsed${inactiveReset}`]],
];
