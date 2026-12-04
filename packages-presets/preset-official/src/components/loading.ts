import type { CustomShortcut } from "../types";

export const loadingShortcuts: CustomShortcut[] = [
  ["loading-shell", ["d:inline-flex", "ali:center", "gap:2", "vertical-align:middle", "flex-shrink:0"]],
  [
    "loading",
    [
      "d:inline-block",
      "flex-shrink:0",
      "aspect-ratio:square",
      "h:auto",
      "pointer-events:none",
      "vertical-align:middle@[:where(:not(span:has(>svg):not(.btn-spinner)))&]",
      "vertical-align:middle@supports(not_selector(:has(a)))",
      "content:['\\200b']@[:where(span&:has(>svg):not(.btn-spinner))]@::before",
      "d:block@[:where(span&:has(>svg):not(.btn-spinner))]@::before",
      "line-height:0@[:where(span&:has(>svg):not(.btn-spinner))]@::before",
      "m-u:50%@[:where(span&:has(>svg):not(.btn-spinner))]@::before",
      "m-n:-50%@[:where(span&:has(>svg):not(.btn-spinner))]@::before",
      "animation:spin",
      "animation-timing:linear",
      "animation:pulse@motion-reduce",
      "w:4.5@[:where(&)]",
      "w:4@[:where(&)]@sm",
    ],
  ],
  ["loading--delayed", ["transition-property:[opacity,visibility]", "transition-duration:0", "transition-delay:500", "opacity:0@starting", "vis:hidden@starting"]],
];
