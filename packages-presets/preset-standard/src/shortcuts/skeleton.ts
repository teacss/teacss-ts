import type { CustomShortcut } from "../types";

export const skeletonShortcuts: CustomShortcut[] = [
  [
    "skeleton",
    `
      radius:1x
      border-style:none!
      bg-image:none!
      bg-clip:border-box!
      shadow:none!
      box-decoration-break:clone!
      text-color:transparent!
      outline-style:none!
      user-select:none!
      pointer-events:none!
      cursor:default!
      animation:skeleton!

      vis:hidden!@::after
      vis:hidden!@::before
      vis:hidden!@>*

      d:block@empty
      h:3x@empty

      radius-l:inherit@[:where(:first-child)]
      radius-r:inherit@[:where(:nth-last-child(2))]

      line-height:1@[:where([data-inline-skeleton])]
      font-family:sans@[:where([data-inline-skeleton])]
    `,
  ],
];
