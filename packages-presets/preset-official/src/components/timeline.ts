import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const timelineShortcuts: CustomShortcut[] = [
  ["timeline", ["plain-list", elementDisplay("flex"), "pos:relative", "min-inline-size:0"]],
  [
    "timeline--vertical",
    [
      "flex-direction:column",
      "justify-items:center@[:where(&)>.timeline-item]",
      "w:1px@[:where(&)>.timeline-item>hr]",
      "h:100%@[:where(&)>.timeline-item>hr]",
      "grid-row-start:1@[:where(&)>.timeline-item>hr:first-child]",
      "grid-column-start:2@[:where(&)>.timeline-item>hr:first-child]",
      "grid-row-start:3@[:where(&)>.timeline-item>hr:last-child]",
      "grid-column-start:2@[:where(&)>.timeline-item>hr:last-child]",
      "grid-area:[1/1/4/2]@[:where(&)>:where(.timeline-item)>.timeline-start]",
      "place-self:[center_end]@[:where(&)>:where(.timeline-item)>.timeline-start]",
      "grid-area:[1/3/4/4]@[:where(&)>:where(.timeline-item)>.timeline-end]",
      "place-self:[center_start]@[:where(&)>:where(.timeline-item)>.timeline-end]",
    ],
  ],
  [
    "timeline-item",
    [
      elementDisplay("grid"),
      "pos:relative",
      "flex-shrink:0",
      "align-items:center",
      "grid-rows:[minmax(0,1fr)_auto_minmax(0,1fr)]",
      "grid-columns:[minmax(0,1fr)_auto_minmax(0,1fr)]",
      "border-width:0@[:where(&)>hr]",
      "w:100%@[:where(&)>hr]",
      "h:1px@[:where(&)>hr]",
      "grid-row-start:2@[:where(&)>hr:first-child]",
      "grid-column-start:1@[:where(&)>hr:first-child]",
      "grid-row-start:2@[:where(&)>hr:last-child]",
      "grid-column-start:3@[:where(&)>hr:last-child]",
    ],
  ],
  ["timeline-start", ["grid-area:[1/1/2/4]@[:where(&)]", "place-self:[end_center]@[:where(&)]", "m:1", "min-inline-size:0"]],
  ["timeline-middle", ["centered", "grid-row-start:2", "grid-column-start:2"]],
  ["timeline-end", ["grid-area:[3/1/4/4]@[:where(&)]", "place-self:[start_center]@[:where(&)]", "m:1", "min-inline-size:0"]],
  ["timeline-box", [elementDisplay("block"), "min-inline-size:0", "rd:6x", "border-width:1", "p-y:2", "p-x:4"]],
];
