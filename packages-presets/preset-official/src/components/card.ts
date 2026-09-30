import type { CustomShortcut } from "../types";

export const cardShortcuts: CustomShortcut[] = [
  ["card", ["stack-column", "min-inline-size:0", "surface-card", "overflow:hidden"]],
  ["card-header", ["d:grid", "grid-columns:[minmax(0,1fr)_auto]", "gap:1.5", "p-x:6", "p-t:6"]],
  ["card-body", ["stack-column", "gap:2", "p:6", "min-inline-size:0"]],
  ["card-footer", ["stack-row", "flex-wrap:wrap", "gap:2", "p-x:6", "p-b:6"]],
  ["card-title", ["heading-inherit", "m:0", "grid-column-start:1", "font-size:4x", "line-height:4x", "font-weight:6x", "overflow-wrap:anywhere"]],
  ["card-description", ["m:0", "grid-column-start:1", "overflow-wrap:anywhere"]],
  ["card-action", ["grid-column-start:2", "grid-row-start:1", "grid-row-end:[span_2]", "align-self:start", "justify-self:end"]],
  [
    "card-media",
    [
      "pos:relative",
      "d:block",
      "m:0",
      "min-inline-size:0",
      "overflow:hidden",
      "flex-shrink:0",
      "d:block@[:where(&)>:is(img,video,picture,svg)]",
      "w:100%@[:where(&)>:is(img,video,picture,svg)]",
      "h:auto@[:where(&)>:is(img,video,picture,svg)]",
      "object-fit:cover@[:where(&)>:is(img,video,picture,svg)]",
      "d:block@[:where(&)>picture>img]",
      "w:100%@[:where(&)>picture>img]",
      "h:auto@[:where(&)>picture>img]",
      "object-fit:cover@[:where(&)>picture>img]",
    ],
  ],
  ["card-overlay", ["fill-absolute", "stack-column", "justify-content:end", "gap:1.5", "p:4"]],
  ["card--side", ["flex-direction:row@[.card&]", "align-items:stretch", "w:100%@[:where(&)>.card-media>:is(img,picture)]", "h:100%@[:where(&)>.card-media>:is(img,picture)]", "w:100%@[:where(&)>.card-media>picture>img]", "h:100%@[:where(&)>.card-media>picture>img]"]],
];
