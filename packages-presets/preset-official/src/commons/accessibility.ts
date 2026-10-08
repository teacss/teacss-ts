import type { CustomShortcut } from "../types";

export const accessibilityShortcuts: CustomShortcut[] = [
  ["sr-only", ["pos:absolute", "w:1px", "h:1px", "p:0", "m:-1px", "overflow:hidden", "clip-path:[inset(50%)]", "white-space:nowrap", "border-width:0"]],
  ["sr-visible", ["pos:static", "w:auto", "h:auto", "p:0", "m:0", "overflow:visible", "clip-path:none", "white-space:normal"]],
  ["focus-proxy", ["outline-style:auto@[&:has(>:is(input,textarea,select):focus-visible)]", "outline-offset:2@[&:has(>:is(input,textarea,select):focus-visible)]"]],
  ["focus-ring", ["outline-style:auto@focus-visible", "outline-width:2@focus-visible", "outline-offset:2@focus-visible"]],
  ["focus-ring--flat", ["outline-offset:0@[.focus-ring&]@focus-visible"]],
  ["focus-ring--inset", ["outline-offset:-2@[.focus-ring&]@focus-visible"]],
  [
    "focus-shadow",
    [
      "outline-style:none@focus-visible",
      "shadow-outline-width:2@focus-visible",
      "shadow-outline-offset:1@focus-visible",
      "outline-width:2@focus-visible@forced-colors",
      "outline-style:solid@focus-visible@forced-colors",
      "outline-offset:1@focus-visible@forced-colors",
      "outline-color:[Highlight]@focus-visible@forced-colors",
    ],
  ],
  [
    "focus-shadow-within",
    ["outline-style:none@focus-within", "shadow-outline-width:2@focus-within", "shadow-outline-offset:1@focus-within", "outline-width:2@focus-within@forced-colors", "outline-style:solid@focus-within@forced-colors", "outline-offset:1@focus-within@forced-colors", "outline-color:[Highlight]@focus-within@forced-colors"],
  ],
  [
    "focus-shadow-flat",
    [
      "outline-style:none@focus-visible",
      "shadow-outline-width:2@focus-visible",
      "shadow-outline-offset:0@focus-visible",
      "outline-width:2@focus-visible@forced-colors",
      "outline-style:solid@focus-visible@forced-colors",
      "outline-offset:0@focus-visible@forced-colors",
      "outline-color:[Highlight]@focus-visible@forced-colors",
    ],
  ],
];
