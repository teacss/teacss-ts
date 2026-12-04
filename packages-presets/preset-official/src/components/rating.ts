import type { CustomShortcut } from "../types";

export const ratingShortcuts: CustomShortcut[] = [
  [
    "rating",
    [
      "stack-row-inline",
      "vertical-align:middle",
      "gap:0.5",
      "appearance:none@[:where(&)_>_input]",
      "appearance:auto@forced-colors@[:where(&)_>_input]",
      "cursor:pointer@[:where(&)_>_input]",
      "ring-solid@[:where(&)_>_input:focus-visible]",
      "w:6@[:where(&)_>_*]",
      "h:6@[:where(&)_>_*]",
      "flex-shrink:0@[:where(&)_>_*]",
      "text-color:neutral-800@[:where(&)_>_*]",
      "text-color:GrayText@forced-colors@[:where(&)_>_*]",
      "text-color:current@[:where(&)_>_:is(:checked,[aria-checked=true],[aria-current=true])]",
      "text-color:current@[:where(&)_>_:has(~:checked,~[aria-checked=true],~[aria-current=true])]",
      "text-color:current@[:where(&)_>_:is(input,[role=radio]):where(:not(:disabled,[aria-disabled=true])):hover]@hover-hover@!forced-colors",
      "text-color:current@[:where(&)_>_:has(~:is(input,[role=radio]):where(:not(:disabled,[aria-disabled=true])):hover)]@hover-hover@!forced-colors",
      "text-color:neutral-800@[:where(&)_>_:is(input,[role=radio]):where(:not(:disabled,[aria-disabled=true])):hover~*]@hover-hover@!forced-colors",
      "transition-property:[color]@[:where(&)_>_*]",
      "transition-duration:150@[:where(&)_>_*]",
      "transition-timing:ease-out@[:where(&)_>_*]",
      "transition:none@motion-reduce@[:where(&)_>_*]",
    ],
  ],
];
