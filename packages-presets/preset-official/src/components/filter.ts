import type { CustomShortcut } from "../types";

const collapsedChoice = "@[&:not([data-filter-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))_>_:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset])]";
const inactiveReset = "@[.filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))_>_&:not(:focus-visible)]";

export const filterShortcuts: CustomShortcut[] = [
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
      "z-index:1@[:where(&)_>_*:focus-visible]",
      `opacity:0${collapsedChoice}`,
      `scale:0${collapsedChoice}`,
      `w:0${collapsedChoice}`,
      `border-width:0${collapsedChoice}`,
      `m-e:0${collapsedChoice}`,
      `p-x:0${collapsedChoice}`,
    ],
  ],
  ["filter-reset", ["aspect-ratio:square", `vis:hidden${inactiveReset}`, `opacity:0${inactiveReset}`, `scale:0${inactiveReset}`, `w:0${inactiveReset}`, `border-width:0${inactiveReset}`, `m-e:0${inactiveReset}`, `p-x:0${inactiveReset}`]],
];
