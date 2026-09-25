import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const cardShortcuts: CustomShortcut[] = [
  ["card", ["vstack", "min-inline-size:0", "rd:6x", "border-width:1", "overflow:hidden"]],
  ["card-header", [elementDisplay("grid"), "grid-columns:[minmax(0,1fr)_auto]", "gap:1.5", "p-x:6", "p-t:6"]],
  ["card-body", ["vstack", "gap:2", "p:6", "min-inline-size:0"]],
  ["card-footer", ["hstack", "flex-wrap:wrap", "gap:2", "p-x:6", "p-b:6"]],
  ["card-title", ["heading-inherit", "m:0", "grid-column-start:1", "font-size:4x", "line-height:4x", "font-weight:6x", "overflow-wrap:anywhere"]],
  ["card-description", ["m:0", "grid-column-start:1", "overflow-wrap:anywhere"]],
  ["card-action", ["grid-column-start:2", "grid-row-start:1", "grid-row-end:[span_2]", "align-self:start", "justify-self:end"]],
  [
    "card-media",
    [
      "pos:relative",
      elementDisplay("block"),
      "m:0",
      "min-inline-size:0",
      "overflow:hidden",
      "flex-shrink:0",
      elementDisplay("block", "@[:where(&)_:is(img,video,picture,svg)]"),
      "w:100%@[:where(&)_:is(img,video,picture,svg)]",
      "h:auto@[:where(&)_:is(img,video,picture,svg)]",
      "object-fit:cover@[:where(&)_:is(img,video,picture,svg)]",
    ],
  ],
  ["card-overlay", ["pos:absolute", "i:0", "vstack", "justify-content:end", "gap:1.5", "p:4"]],
  ["card--side", ["flex-direction:row@[.card&]", "align-items:stretch", "w:100%@[:where(&)>_.card-media_img]", "h:100%@[:where(&)>_.card-media_img]"]],
];
