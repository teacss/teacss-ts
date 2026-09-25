import type { CustomShortcut } from "../types";

export const loadingShortcuts: CustomShortcut[] = [
  ["loading-shell", ["d:inline-flex", "vertical-align:middle", "flex-shrink:0"]],
  ["loading", ["d:inline-block", "flex-shrink:0", "aspect-ratio:square", "h:auto", "pointer-events:none", "vertical-align:middle", "animation:spin", "animation-timing:linear", "animation:none@motion-reduce", "w:4.5@[:where(&)]", "w:4@[:where(&)]@sm"]],
];
