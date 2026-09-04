import type { CustomShortcut } from "../types";

export const toggleShortcuts: CustomShortcut[] = [
  [
    "toggle",
    [
      "checkable-base",
      "user-select:none",
      "w:10.5",
      "h:6",
      "rd:9999px",
      "border-width:1",
      "content:empty@::before",
      "d:block@::before",
      "pos:absolute@::before",
      "i-t:0.5@::before",
      "i-s:0.5@::before",
      "translate:[0_0]@::before",
      "h:[calc(100%_-_0.25rem)]@::before",
      "aspect-ratio:square@::before",
      "rd:9999px@::before",
      "translate:[100%_0]@[&:is(:checked,[aria-checked=true],:has(:checked))]@::before",
      "translate:[-100%_0]@[&:is(:checked,[aria-checked=true],:has(:checked))]@::before@rtl",
      "transition:[translate_150ms_ease-out]@::before",
      "transition:none@motion-reduce@::before",
    ],
  ],
];
