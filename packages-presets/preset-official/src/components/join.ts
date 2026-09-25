import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const joinShortcuts: CustomShortcut[] = [
  [
    "join",
    [
      elementDisplay("inline-flex"),
      "w:fit",
      "flex-direction:row",
      "align-items:stretch",
      "z-index:1@[&_>_*:focus-within]",
      "rd-s:4x@[&_>_*:not([hidden])]",
      "rd-e:0@[&_>_*:not([hidden])]",
      "rd-s:0@[&_>_*:not([hidden])_~_*:not([hidden])]",
      "rd-e:4x@[&_>_*:not([hidden]):not(:has(~*:not([hidden])))]",
      "m-s:-1px@[&_>_*:not([hidden])_~_*:not([hidden])]",
    ],
  ],
  [
    "join--block",
    [
      "flex-direction:column@[&:not(:root)]",
      "rd-u:4x@[&:not(:root)_>_*:not([hidden])]",
      "rd-n:0@[&:not(:root)_>_*:not([hidden])]",
      "rd-u:0@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
      "rd-n:4x@[&:not(:root)_>_*:not([hidden]):not(:has(~*:not([hidden])))]",
      "m-s:0@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
      "m-u:-1px@[&:not(:root)_>_*:not([hidden])_~_*:not([hidden])]",
    ],
  ],
  ["join-separator", ["flex-shrink:0", "flex-grow:0", "flex-basis:px", "align-self:stretch", "pointer-events:none", "z-index:2", "border-width:0"]],
  ["join-text", ["text-control", "control-icon", "inline-hstack", "gap:2", "white-space:nowrap", "rd:4x", "border-width:1", "p-x:3"]],
];
