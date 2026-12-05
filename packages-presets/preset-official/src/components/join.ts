import type { CustomShortcut } from "../types";

// An outline button joined to a field takes the field's border colours.
const fieldJoin = ":where(&:has(>:is(.input,.select,.input-shell,.join-text,.file-input,.otp,.color-input)))";

export const joinShortcuts: CustomShortcut[] = [
  [
    "join",
    [
      "d:inline-flex",
      "w:fit",
      "flex-direction:row",
      "ali:stretch",
      "z-index:1@[&_>_*:hover]",
      "z-index:2@[&_>_*:focus-within]",
      "rd-s:0@[&:not(.join--block)_>_*:not([hidden])_~_*:not([hidden])]",
      "rd-e:0@[&:not(.join--block)_>_*:not([hidden]):has(~*:not([hidden]))]",
      "m-s:-1px@[&_>_*:not([hidden])_~_*:not([hidden])]",
      `border-color:neutral-800@[${fieldJoin}_>_.btn--outline]`,
      `border-color:neutral-850@[${fieldJoin}_>_.btn--outline:hover:where(:not(:disabled,[aria-disabled=true]))]@hover-hover@!forced-colors`,
    ],
  ],
  [
    "join--block",
    [
      "flex-direction:column@[&:not(:root)]",
      "rd-u:0@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
      "rd-n:0@[&:not(:root)_>_*:not([hidden]):has(~*:not([hidden]))]",
      "m-s:0@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
      "m-u:-1px@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
      "rd-se:3x@[&:not(:root,.join--block)_>_*:not([hidden]):has(~*:not([hidden])):not(*:not([hidden])~*)]",
      "rd-es:3x@[&:not(:root,.join--block)_>_*:not([hidden])_~_*:not([hidden]):not(:has(~*:not([hidden])))]",
    ],
  ],
  ["join-separator", ["flex-shrink:0", "flex-grow:0", "flex-basis:px", "als:stretch", "pointer-events:none", "z-index:2", "border-width:0", "bg-color:neutral-500"]],
  ["join-text", ["label-2x", "control-icon", "stack-row-inline", "gap:2", "white-space:nowrap", "rd:3x", "border-width:1", "border-color:neutral-800", "p-x:3"]],
];
