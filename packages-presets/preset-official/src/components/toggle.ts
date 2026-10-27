import { nativeFocusProxy } from "../commons/control";
import type { CustomShortcut } from "../types";

export const toggleShortcuts: CustomShortcut[] = [
  // Container width minus the thumb and both fixed edge gaps; ordinary w/h
  // utilities can resize the track without changing its checked geometry.
  ["toggle--checked", ["translate:[calc(100cqw_-_100%_-_0.25rem)_0]@::before", "translate:[calc(-100cqw_+_100%_+_0.25rem)_0]@[&:dir(rtl)]@::before"], { sort: 1 }],
  [
    "toggle",
    [
      "checkable-base",
      ...nativeFocusProxy,
      "look-dimmed@[&:has(>input:disabled)]",
      "cursor:not-allowed@[&:has(>input:disabled)]",
      "w:10.5",
      "h:6",
      "p:0",
      "container-type:inline-size",
      "rd:9999px",
      "border-width:1",
      "content:empty@::before",
      "d:block@::before",
      "pos:absolute@::before",
      "i-t:0.125rem@::before",
      "i-s:0.125rem@::before",
      "translate:[0_0]@::before",
      "h:[calc(100%_-_0.25rem)]@::before",
      "aspect-ratio:square@::before",
      "rd:9999px@::before",
      "toggle--checked@[&:is(:checked,[aria-checked=true],:has(>input:checked))]",
      "transition:[translate_150ms_ease-out]@::before",
      "transition:none@motion-reduce@::before",
      "border-width:1@forced-colors@::before",
      "border-style:solid@forced-colors@::before",
      "appearance:auto@forced-colors@[&:is(input)]",
      "d:none@forced-colors@[&:is(input)]@::before",
    ],
  ],
];
