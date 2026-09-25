import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const chatShortcuts: CustomShortcut[] = [
  ["chat", [elementDisplay("grid"), "grid-auto-rows:[min-content]", "p-y:1", "gap-column:3@[:has(>.chat-media)]"]],
  ["chat--start", ["grid-columns:[minmax(0,1fr)]", "place-items:start", "grid-columns:[auto_minmax(0,1fr)]@[:has(>.chat-media)]", "grid-column-start:1@[:where(&)>.chat-media]", "grid-column-start:2@[:where(&):has(>.chat-media)>*:not(.chat-media)]", "rd-es:0@[:where(&)>.chat-bubble]"]],
  ["chat--end", ["grid-columns:[minmax(0,1fr)]", "place-items:end", "grid-columns:[minmax(0,1fr)_auto]@[:has(>.chat-media)]", "grid-column-start:2@[:where(&)>.chat-media]", "grid-column-start:1@[:where(&):has(>.chat-media)>*:not(.chat-media)]", "rd-ee:0@[:where(&)>.chat-bubble]"]],
  ["chat-media", ["grid-row-span:2", "align-self:end", "align-self:end@[.avatar&]"]],
  ["chat-header", ["text-caption", "grid-row-start:1", "hstack", "gap:1"]],
  ["chat-footer", ["text-caption", "grid-row-start:3", "hstack", "gap:1"]],
  ["chat-bubble", ["grid-row-end:3", elementDisplay("block"), "pos:relative", "w:fit", "min-w:10", "max-w:90%", "min-h:8", "p-y:2", "p-x:4", "rd:4x", "overflow-wrap:anywhere"]],
];
