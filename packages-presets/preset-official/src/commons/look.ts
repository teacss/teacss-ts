import type { CustomShortcut } from "../types";

// A look is how an element appears in one state, with no trigger: consumers
// attach their own (`look-dimmed@data-disabled`). Only accessibility guards
// travel with a look, and transitions stay on the base so release animates.
export const lookShortcuts: CustomShortcut[] = [
  ["look-dimmed", ["opacity:64"]],
  ["look-pressed", ["scale:96", "scale:none@motion-reduce"]],
  ["look-faded", ["opacity:0"]],
  ["look-faded-down", ["opacity:0", "translate-y:2"]],
];
