import type { CustomShortcut } from "../types";

const chevronBase = [
  // An empty span centers its chevron on the line where 1lh is supported.
  "d:inline-block@[:where(span&:empty)]",
  "content:empty@::after",
  "d:inline-block@::after",
  "vertical-align:top@[:where(span:empty)]@supports(height:1lh)@::after",
  "m-block:[calc((1lh_-_var(--spacing)_*_2)_/_2)]@[:where(span:empty)]@supports(height:1lh)@::after",
  "flex-shrink:0@::after",
  "w:2@::after",
  "h:2@::after",
  "transition-property:transform@::after",
  "transition-duration:150@::after",
  "transition-timing:ease-out@::after",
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
  ["chevron-left", [...chevronBase, "rotate:135@::after", "rotate:315@[&:where(:dir(rtl))]@::after"]],
  ["chevron-right", [...chevronBase, "rotate:315@::after", "rotate:135@[&:where(:dir(rtl))]@::after"]],
];
