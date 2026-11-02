import type { CustomShortcut } from "../types";

export const collapseShortcuts: CustomShortcut[] = [
  // Open looks: the collapse composes them with native details[open]; a
  // framework attaches its own (`collapse--open@data-open`).
  ["collapse--open", ["grid-rows:[max-content_1fr]"]],
  ["collapse-content--open", ["vis:visible", "p-b:4"]],
  ["collapse-icon--open", ["rotate:180"]],
  ["collapse-chevron--open", ["rotate:225@::after"], { sort: 1 }],
  [
    "collapse",
    [
      "d:grid",
      "grid-columns:[minmax(0,1fr)]",
      "grid-rows:[max-content_0fr]",
      "w:100%",
      "min-inline-size:0",
      "pos:relative",
      "isolation:isolate",
      "rd:4x",
      "transition:[grid-template-rows_200ms_ease-out]",
      "transition:none@motion-reduce",
      "collapse--open@open",
      "overflow:clip@[&::details-content]",
      "overflow-clip-m:4@[&::details-content]",
      "transition:[content-visibility_200ms_allow-discrete]@[&::details-content]",
      "transition:none@motion-reduce@[&::details-content]",
    ],
  ],
  ["collapse-title", ["stack-row", "collapse-marker-reset", "gap:2", "w:100%", "min-inline-size:0", "min-h:[1lh]", "grid-row-start:1", "grid-column-start:1", "p:4", "p-e:12", "pos:relative", "text-align:start", "cursor:pointer"]],
  ["collapse-marker-reset", ["list-style-type:none", "d:none@[&::-webkit-details-marker]"]],
  ["collapse-chevron", ["chevron-down", "collapse-chevron--open@[details[open]_>_summary&]"]],
  [
    "collapse-motion",
    [
      "interpolate-size:allow-keywords@[details&]@supports(interpolate-size:allow-keywords)@motion-safe",
      "h:0@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "overflow:clip@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "overflow-clip-m:4@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "transition:[height_200ms_ease-out,content-visibility_200ms_allow-discrete]@[details&::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
      "h:auto@[details&[open]::details-content]@supports(interpolate-size:allow-keywords)@motion-safe",
    ],
  ],
  ["collapse-icon", ["pos:absolute", "i-e:4", "center-flex-inline", "w:4", "h:4", "flex-shrink:0", "pointer-events:none", "transition-transform", "transition:none@motion-reduce", "collapse-icon--open@[.collapse[open]_>_.collapse-title_>_&]"]],
  ["collapse-folds", ["d:none@[&:not([open])_>_*:not(summary)]"]],
  ["collapse-content", ["grid-row-start:2", "grid-column-start:1", "min-h:0", "min-inline-size:0", "overflow:clip", "overflow-clip-m:4", "vis:hidden@[:where(&)]", "p-x:4", "p-b:0", "collapse-content--open@[[open]_>_&]", "transition:[padding_150ms_ease-out,visibility_200ms_ease-out]", "transition:none@motion-reduce"]],
];
