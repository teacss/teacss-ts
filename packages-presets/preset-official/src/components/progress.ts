import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const progressShortcuts: CustomShortcut[] = [
  [
    "progress",
    [
      "appearance:none",
      elementDisplay("block"),
      "pos:relative",
      "w:100%",
      "h:1.5",
      "min-inline-size:0",
      "rd:9999px",
      "border-width:0",
      "overflow:hidden",
      "rd:9999px@[&::-webkit-progress-bar]",
      "rd:9999px@[&::-webkit-progress-value]",
      "rd:9999px@[&::-moz-progress-bar]",
      "transition-property:[inline-size]@[&::-webkit-progress-value]",
      "transition-duration:300@[&::-webkit-progress-value]",
      "transition-timing:ease-out@[&::-webkit-progress-value]",
      "transition-property:[inline-size]@[&::-moz-progress-bar]",
      "transition-duration:300@[&::-moz-progress-bar]",
      "transition-timing:ease-out@[&::-moz-progress-bar]",
      "transition:none@motion-reduce@[&::-webkit-progress-value]",
      "transition:none@motion-reduce@[&::-moz-progress-bar]",
    ],
  ],
  ["progress-indicator", [elementDisplay("block"), "h:100%", "max-w:100%", "rd:9999px", "transition-property:[width]", "transition-duration:300", "transition-timing:ease-out", "transition:none@motion-reduce"]],
  ["progress-indicator--indeterminate", ["w:1/3", "w:100%@motion-reduce"]],
];
