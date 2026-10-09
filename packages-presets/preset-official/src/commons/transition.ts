import type { CustomShortcut } from "../types";

export const transitionShortcuts: CustomShortcut[] = [
  ["icon-crossfade", ["d:flex", "flex-shrink:0", "pointer-events:none", "transition-property:[opacity,filter,scale]@motion-safe", "transition-duration:300@motion-safe", "transition-timing:[cubic-bezier(0.2,0,0,1)]@motion-safe"]],
  ["transition-none", ["transition-property:none", "transition-timing:ease", "transition-duration:150"]],
  ["transition-all", ["transition-property:all", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-colors", ["transition-property:colors", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-opacity", ["transition-property:opacity", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  ["transition-shadow", ["transition-property:shadow", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
  // Overlay enter/leave: opacity and translate, with display and overlay kept
  // discrete so a closing dialog stays painted until the fade ends.
  ["transition-overlay", ["transition:[opacity_150ms_ease-out,translate_150ms_ease-out,display_150ms_allow-discrete,overlay_150ms_allow-discrete]", "transition:none@motion-reduce"]],
  ["transition-transform", ["transition-property:transform", "transition-timing:ease", "transition-duration:150", "transition:none@motion-reduce"]],
];
