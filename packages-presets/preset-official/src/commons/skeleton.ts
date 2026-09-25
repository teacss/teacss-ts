import { elementDisplay } from "../display";
import type { CustomShortcut } from "../types";

export const skeletonShortcuts: CustomShortcut[] = [
  [
    "skeleton",
    [
      "rd:1x",
      "border-style:none!",
      "bg-image:none!",
      "bg-clip:border-box!",
      "shadow:none!",
      "box-decoration-break:clone!",
      "text-color:transparent!",
      "user-select:none!",
      "pointer-events:none!",
      "cursor:default!",
      "animation:skeleton!",
      "animation:none!@motion-reduce",
      "vis:hidden!@::after",
      "vis:hidden!@::before",
      "vis:hidden!@>*",
      elementDisplay("block", "@empty"),
      "h:3x@empty",
      "rd-l:inherit@[:where(:first-child)]",
      "rd-r:inherit@[:where(:nth-last-child(2))]",
      "line-height:1@[:where([data-inline-skeleton])]",
      "font-family:sans@[:where([data-inline-skeleton])]",
    ],
  ],
];
