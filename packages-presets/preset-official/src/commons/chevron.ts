import type { CustomShortcut } from "../types";

const chevronBase = [
  "content:empty@::after",
  "d:inline-block@::after",
  "flex-shrink:0@::after",
  "w:2@::after",
  "h:2@::after",
  "transition-property:transform@::after",
  "transition-duration:200@::after",
  "transition:none@motion-reduce@::after",
  "border-style:solid@::after",
  "border-t-width:0@::after",
  "border-l-width:0@::after",
  "border-r-width:2@::after",
  "border-b-width:2@::after",
  "border-color:current@::after",
  // The V sits (s - b) / (2√2) toward its point; `transform` composes after
  // `rotate`, so this local-frame shift recentres every direction and rotation.
  "transform:[translate(calc((2px_-_var(--spacing)_*_2)_/_4),calc((2px_-_var(--spacing)_*_2)_/_4))]@::after",
];

export const chevronShortcuts: CustomShortcut[] = [
  ["chevron-up", [...chevronBase, "rotate:225@::after"]],
  ["chevron-down", [...chevronBase, "rotate:45@::after"]],
  ["chevron-left", [...chevronBase, "rotate:135@::after"]],
  ["chevron-right", [...chevronBase, "rotate:315@::after"]],
];
