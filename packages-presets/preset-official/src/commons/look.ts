import type { CustomShortcut } from "../types";

// A look is how an element appears in one state, with no trigger: consumers
// attach their own (`dimmed@data-disabled`). Only accessibility guards
// travel with a look, and transitions stay on the base so release animates.
export const lookShortcuts: CustomShortcut[] = [
  ["dimmed", ["opacity:64"], { sort: 1 }],
  ["pressed", ["scale:96", "scale:none@motion-reduce"], { sort: 1 }],
  ["faded", ["opacity:0"], { sort: 1 }],
  ["faded-down", ["opacity:0", "translate-y:1"], { sort: 1 }],
  ["shown", ["vis:visible", "opacity:100", "pointer-events:auto"], { sort: 1 }],
  ["offscreen-block-start", ["translate-y:-100%"], { sort: 1 }],
  ["offscreen-block-end", ["translate-y:100%"], { sort: 1 }],
  ["offscreen-inline-start", ["translate-x:-100%", "translate-x:100%@[&:where(:dir(rtl))]"], { sort: 1 }],
  ["offscreen-inline-end", ["translate-x:100%", "translate-x:-100%@[&:where(:dir(rtl))]"], { sort: 1 }],
  ["ring", ["outline-style:auto", "outline-width:2", "outline-offset:2"], { sort: 1 }],
  ["ring-flat", ["outline-style:auto", "outline-width:2", "outline-offset:0"], { sort: 1 }],
  ["ring-inset", ["outline-style:auto", "outline-width:2", "outline-offset:-2"], { sort: 1 }],
  ["ring-solid", ["outline-style:solid", "outline-width:2", "outline-offset:2", "outline-color:focused-900"], { sort: 1 }],
  // The ring is a shadow so it follows radius; forced colors restore a real outline.
  ["ring-shadow", ["outline-style:none", "shadow-outline-width:2", "shadow-outline-offset:1", "outline-width:2@forced-colors", "outline-style:solid@forced-colors", "outline-offset:1@forced-colors", "outline-color:[Highlight]@forced-colors"], { sort: 1 }],
  ["ring-shadow-flat", ["outline-style:none", "shadow-outline-width:2", "shadow-outline-offset:0", "outline-width:2@forced-colors", "outline-style:solid@forced-colors", "outline-offset:0@forced-colors", "outline-color:[Highlight]@forced-colors"], { sort: 1 }],
  // A row's hover fill, skipped on a disabled item.
  ["hoverable", ["bg-color:neutral-300@hover@hover-hover@[&:where(:not(:disabled,[aria-disabled=true]))]@!forced-colors"], { sort: 1 }],
];
