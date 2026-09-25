import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const loadingShortcuts: CustomShortcut[] = [
  ["loading-shell", [elementDisplay("inline-flex"), "vertical-align:middle", "flex-shrink:0"]],
  ["loading", [elementDisplay("inline-block"), "flex-shrink:0", "aspect-ratio:square", "h:auto", "pointer-events:none", "vertical-align:middle", "animation:spin", "animation-timing:linear", "animation:none@motion-reduce", "w:4.5@[:where(&)]", "w:4@[:where(&)]@sm"]],
];
