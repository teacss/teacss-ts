import type { CustomShortcut } from "../types";

export const transitionShortcuts: CustomShortcut[] = [
  ["transition-none", ["transition-property:none", "transition-timing:ease", "transition-duration:150"]],
  ["transition-all", ["transition-property:all", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-colors", ["transition-property:colors", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-opacity", ["transition-property:opacity", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-shadow", ["transition-property:shadow", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-transform", ["transition-property:transform", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
];
