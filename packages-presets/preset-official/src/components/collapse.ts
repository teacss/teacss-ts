import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const collapseShortcuts: CustomShortcut[] = [
  [
    "collapse",
    [
      elementDisplay("grid"),
      "grid-columns:[minmax(0,1fr)]",
      "grid-rows:[max-content_0fr]",
      "w:100%",
      "min-inline-size:0",
      "pos:relative",
      "isolation:isolate",
      "rd:5x",
      "transition:[grid-template-rows_200ms_ease-out]",
      "transition:none@motion-reduce",
      "grid-rows:[max-content_1fr]@open",
      "grid-rows:[max-content_1fr]@data-open",
      "overflow:hidden@[&::details-content]",
      "transition:[content-visibility_200ms_allow-discrete]@[&::details-content]",
      "transition:none@motion-reduce@[&::details-content]",
    ],
  ],
  ["collapse-title", ["hstack", "collapse-marker-reset", "gap:2", "w:100%", "min-inline-size:0", "min-h:[1lh]", "grid-row-start:1", "grid-column-start:1", "p:4", "p-e:12", "pos:relative", "text-align:start", "cursor:pointer"]],
  ["collapse-marker-reset", ["list-style-type:none", "d:none@[&::-webkit-details-marker]"]],
  ["collapse-chevron", ["chevron-down", "rotate:225@[details[open]_>_summary&]@::after"]],
  [
    "collapse-motion",
    [
      "interpolate-size:allow-keywords@[details&]@supports(interpolate-size:allow-keywords)@motion-safe",
      "h:0@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "overflow:hidden@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "transition:[height_200ms_ease-out,content-visibility_200ms_allow-discrete]@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "h:auto@[details&[open]::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
    ],
  ],
  ["collapse-icon", ["pos:absolute", "i-e:4", "inline-centered", "w:4", "h:4", "flex-shrink:0", "pointer-events:none", "transition-transform", "transition:none@motion-reduce", "rotate:180@[.collapse[open]_>_.collapse-title_>_&]", "rotate:180@[.collapse[data-open]_>_.collapse-title_>_&]"]],
  ["collapse-folds", [elementDisplay("none", "@[&:not([open])_>_*:not(summary)]")]],
  [
    "collapse-content",
    [
      "grid-row-start:2",
      "grid-column-start:1",
      "min-h:0",
      "min-inline-size:0",
      "overflow:hidden",
      "vis:hidden",
      "p-x:4",
      "p-b:0",
      "vis:visible@[[open]_>_&]",
      "vis:visible@[[data-open]_>_&]",
      "p-b:4@[[open]_>_&]",
      "p-b:4@[[data-open]_>_&]",
      "transition:[padding_150ms_ease-out,visibility_200ms_ease-out]",
      "transition:none@motion-reduce",
    ],
  ],
];
