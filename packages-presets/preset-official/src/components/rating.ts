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
      "w:6@[:where(&)_>_*]",
      "h:6@[:where(&)_>_*]",
      "flex-shrink:0@[:where(&)_>_*]",
      "opacity:80@[&_>_*]",
      "text-color:neutral-600@[:where(&)_>_*]",
      "text-color:GrayText@forced-colors@[:where(&)_>_*]",
      "text-color:current@[:where(&)_>_:is(:checked,[aria-checked=true],[aria-current=true])]",
      "text-color:current@[:where(&)_>_:has(~:checked,~[aria-checked=true],~[aria-current=true])]",
      "transition-property:opacity@[:where(&)_>_*]",
      "transition-duration:150@[:where(&)_>_*]",
      "transition-timing:ease-out@[:where(&)_>_*]",
      "transition:none@motion-reduce@[:where(&)_>_*]",
      "opacity:100@[:where(&)_>_:is(:checked,[aria-checked=true],[aria-current=true])]",
      "opacity:100@[:where(&)_>_:has(~:checked,~[aria-checked=true],~[aria-current=true])]",
      "opacity:100@[:where(&)_>_:focus-visible]",
      "opacity:100@forced-colors@[&_>_*]",
    ],
  ],
];
