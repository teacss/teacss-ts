import type { CustomShortcut } from "../types";

// A look is how an element appears in one state, with no trigger: consumers
// attach their own (`look-dimmed@data-disabled`). Only accessibility guards
// travel with a look, and transitions stay on the base so release animates.
export const lookShortcuts: CustomShortcut[] = [
  ["look-dimmed", ["opacity:64"]],
  ["look-pressed", ["scale:96", "scale:none@motion-reduce"]],
  ["look-faded", ["opacity:0"]],
  ["look-faded-down", ["opacity:0", "translate-y:1"]],
  ["look-shown", ["vis:visible", "opacity:100", "pointer-events:auto"]],
  ["look-offscreen-block-start", ["translate-y:-100%"]],
  ["look-offscreen-block-end", ["translate-y:100%"]],
  ["look-offscreen-inline-start", ["translate-x:-100%", "translate-x:100%@[&:where(:dir(rtl))]"]],
  ["look-offscreen-inline-end", ["translate-x:100%", "translate-x:-100%@[&:where(:dir(rtl))]"]],
  ["look-ring", ["outline-style:auto", "outline-width:2", "outline-offset:2"]],
  ["look-ring-flat", ["outline-style:auto", "outline-width:2", "outline-offset:0"]],
  ["look-ring-inset", ["outline-style:auto", "outline-width:2", "outline-offset:-2"]],
  ["look-ring-solid", ["outline-style:solid", "outline-width:2", "outline-offset:2", "outline-color:focused-900"]],
  // The ring is a shadow so it follows radius; forced colors restore a real outline.
  ["look-ring-shadow", ["outline-style:none", "shadow-outline-width:2", "shadow-outline-offset:1", "outline-width:2@forced-colors", "outline-style:solid@forced-colors", "outline-offset:1@forced-colors", "outline-color:[Highlight]@forced-colors"]],
  ["look-ring-shadow-flat", ["outline-style:none", "shadow-outline-width:2", "shadow-outline-offset:0", "outline-width:2@forced-colors", "outline-style:solid@forced-colors", "outline-offset:0@forced-colors", "outline-color:[Highlight]@forced-colors"]],
];
